const vscode = require('vscode');
const http = require('http');
const https = require('https');

// ─────────────────────────────────────────────
// SESSION MANAGER  (persists across VS Code restarts)
// ─────────────────────────────────────────────
class SessionManager {
  constructor(context) {
    this.ctx = context;
  }

  all() {
    return this.ctx.globalState.get('aiAgent.sessions', []);
  }

  currentId() {
    return this.ctx.globalState.get('aiAgent.currentId', null);
  }

  current() {
    const id = this.currentId();
    const sessions = this.all();
    let session = sessions.find(s => s.id === id);
    if (!session) session = this.create();
    return session;
  }

  create() {
    const sessions = this.all();
    const id = `s_${Date.now()}`;
    const session = {
      id,
      name: `Session ${sessions.length + 1}`,
      createdAt: new Date().toLocaleString(),
      messages: []
    };
    sessions.push(session);
    this._save(sessions, id);
    return session;
  }

  get(id) {
    return this.all().find(s => s.id === id) || null;
  }

  switchTo(id) {
    this.ctx.globalState.update('aiAgent.currentId', id);
  }

  addMessage(sessionId, message) {
    const sessions = this.all();
    const s = sessions.find(s => s.id === sessionId);
    if (!s) return;
    s.messages.push(message);
    // Auto-name session from first user message
    const userMsgs = s.messages.filter(m => m.role === 'user');
    if (userMsgs.length === 1 && message.role === 'user') {
      s.name = message.content.slice(0, 45) + (message.content.length > 45 ? '…' : '');
    }
    this.ctx.globalState.update('aiAgent.sessions', sessions);
  }

  updateLastAssistant(sessionId, content) {
    const sessions = this.all();
    const s = sessions.find(s => s.id === sessionId);
    if (!s) return;
    const last = [...s.messages].reverse().find(m => m.role === 'assistant');
    if (last) last.content = content;
    this.ctx.globalState.update('aiAgent.sessions', sessions);
  }

  delete(id) {
    let sessions = this.all().filter(s => s.id !== id);
    const newCurrent = this.currentId() === id
      ? (sessions.length ? sessions[sessions.length - 1].id : null)
      : this.currentId();
    this._save(sessions, newCurrent);
  }

  clearAll() {
    this._save([], null);
  }

  _save(sessions, currentId) {
    this.ctx.globalState.update('aiAgent.sessions', sessions);
    this.ctx.globalState.update('aiAgent.currentId', currentId);
  }
}

// ─────────────────────────────────────────────
// OLLAMA STREAMING CLIENT
// ─────────────────────────────────────────────
function ollamaStream({ url, model, messages, onChunk, onDone, onError }) {
  const body = Buffer.from(JSON.stringify({ model, messages, stream: true }));
  const parsed = new URL(url + '/api/chat');
  const lib = parsed.protocol === 'https:' ? https : http;

  const req = lib.request({
    hostname: parsed.hostname,
    port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
    path: parsed.pathname,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': body.length
    }
  }, (res) => {
    let buffer = '';
    res.on('data', chunk => {
      buffer += chunk.toString();
      const lines = buffer.split('\n');
      buffer = lines.pop(); // keep incomplete line
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const data = JSON.parse(line);
          if (data.message?.content) onChunk(data.message.content);
          if (data.done) onDone();
        } catch (_) {}
      }
    });
    res.on('end', onDone);
    res.on('error', onError);
  });

  req.on('error', onError);
  req.write(body);
  req.end();
  return req; // caller can call req.destroy() to abort
}

function fetchModels(url, callback) {
  const parsed = new URL(url + '/api/tags');
  const lib = parsed.protocol === 'https:' ? https : http;
  const req = lib.get({
    hostname: parsed.hostname,
    port: parsed.port || 80,
    path: parsed.pathname
  }, (res) => {
    let data = '';
    res.on('data', c => data += c);
    res.on('end', () => {
      try {
        const json = JSON.parse(data);
        callback(null, (json.models || []).map(m => m.name));
      } catch (e) {
        callback(e, []);
      }
    });
  });
  req.on('error', e => callback(e, []));
}

// ─────────────────────────────────────────────
// WEBVIEW PROVIDER
// ─────────────────────────────────────────────
class AIAgentViewProvider {
  constructor(context, sessions) {
    this.ctx = context;
    this.sessions = sessions;
    this._view = null;
    this._currentReq = null;
  }

  resolveWebviewView(webviewView) {
    this._view = webviewView;
    webviewView.webview.options = { enableScripts: true };
    webviewView.webview.html = getWebviewHTML();

    // Handle messages from webview
    webviewView.webview.onDidReceiveMessage(msg => {
      switch (msg.type) {
        case 'ready':         this._sendInit(); break;
        case 'sendMessage':   this._handleSend(msg); break;
        case 'newSession':    this._newSession(); break;
        case 'switchSession': this._switchSession(msg.id); break;
        case 'deleteSession': this._deleteSession(msg.id); break;
        case 'stopStream':    if (this._currentReq) { this._currentReq.destroy(); this._currentReq = null; } break;
        case 'insertCode':    this._insertToEditor(msg.code); break;
        case 'refreshModels': this._refreshModels(); break;
      }
    });
  }

  _post(msg) {
    this._view?.webview.postMessage(msg);
  }

  _sendInit() {
    const session = this.sessions.current();
    this._post({
      type: 'init',
      sessions: this.sessions.all(),
      currentId: session.id,
      messages: session.messages
    });
    this._refreshModels();
  }

  _newSession() {
    const s = this.sessions.create();
    this._post({
      type: 'sessionChanged',
      sessions: this.sessions.all(),
      currentId: s.id,
      messages: []
    });
  }

  _switchSession(id) {
    this.sessions.switchTo(id);
    const s = this.sessions.get(id);
    this._post({
      type: 'sessionChanged',
      sessions: this.sessions.all(),
      currentId: id,
      messages: s ? s.messages : []
    });
  }

  _deleteSession(id) {
    this.sessions.delete(id);
    const current = this.sessions.current();
    this._post({
      type: 'sessionChanged',
      sessions: this.sessions.all(),
      currentId: current.id,
      messages: current.messages
    });
  }

  _handleSend({ text, model, sessionId }) {
    const config = vscode.workspace.getConfiguration('aiCodeAgent');
    const url = config.get('ollamaUrl', 'http://localhost:11434');

    // Get current editor context
    const editor = vscode.window.activeTextEditor;
    let contextMsg = text;
    if (editor) {
      const sel = editor.selection;
      const selectedText = editor.document.getText(sel);
      const lang = editor.document.languageId;
      if (selectedText) {
        contextMsg = `${text}\n\n[Selected ${lang} code]:\n\`\`\`${lang}\n${selectedText}\n\`\`\``;
      }
    }

    // Save user message
    const userMsg = { role: 'user', content: contextMsg };
    this.sessions.addMessage(sessionId, userMsg);

    // Prepare messages for API (include system prompt)
    const session = this.sessions.get(sessionId);
    const apiMessages = [
      { role: 'system', content: 'You are an expert coding assistant. When providing code, always wrap it in markdown code blocks with the language. Be concise and precise.' },
      ...(session?.messages || [])
    ];

    // Placeholder for assistant reply
    const assistantMsg = { role: 'assistant', content: '' };
    this.sessions.addMessage(sessionId, assistantMsg);

    this._post({ type: 'streamStart' });

    let fullContent = '';

    this._currentReq = ollamaStream({
      url, model, messages: apiMessages,
      onChunk: (chunk) => {
        fullContent += chunk;
        this._post({ type: 'streamChunk', chunk });
      },
      onDone: () => {
        this.sessions.updateLastAssistant(sessionId, fullContent);
        this._post({ type: 'streamEnd' });
        this._currentReq = null;
      },
      onError: (err) => {
        this._post({ type: 'streamError', message: `Ollama error: ${err.message}. Is Ollama running?` });
        this._currentReq = null;
      }
    });
  }

  _insertToEditor(code) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showWarningMessage('No active editor to insert code into.');
      return;
    }
    editor.edit(editBuilder => {
      editBuilder.insert(editor.selection.active, code);
    });
    vscode.window.showInformationMessage('Code inserted!');
  }

  _refreshModels() {
    const config = vscode.workspace.getConfiguration('aiCodeAgent');
    const url = config.get('ollamaUrl', 'http://localhost:11434');
    fetchModels(url, (err, models) => {
      if (err || models.length === 0) {
        this._post({ type: 'modelsLoaded', models: ['codellama', 'llama3', 'deepseek-coder', 'mistral'], error: true });
      } else {
        const config2 = vscode.workspace.getConfiguration('aiCodeAgent');
        const defaultModel = config2.get('defaultModel', 'codellama');
        this._post({ type: 'modelsLoaded', models, defaultModel });
      }
    });
  }

  newSession() { this._newSession(); }
  clearAll() {
    this.sessions.clearAll();
    this._newSession();
  }
}

// ─────────────────────────────────────────────
// WEBVIEW HTML
// ─────────────────────────────────────────────
function getWebviewHTML() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: var(--vscode-font-family, monospace);
  font-size: 13px;
  color: var(--vscode-foreground);
  background: var(--vscode-sideBar-background);
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

/* TOP BAR */
#topbar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border-bottom: 1px solid var(--vscode-panel-border);
  background: var(--vscode-editor-background);
  flex-shrink: 0;
}
#sessionSelect {
  flex: 1;
  background: var(--vscode-dropdown-background);
  color: var(--vscode-dropdown-foreground);
  border: 1px solid var(--vscode-dropdown-border);
  padding: 3px 6px;
  border-radius: 3px;
  font-size: 12px;
  cursor: pointer;
}
#modelSelect {
  background: var(--vscode-dropdown-background);
  color: var(--vscode-dropdown-foreground);
  border: 1px solid var(--vscode-dropdown-border);
  padding: 3px 6px;
  border-radius: 3px;
  font-size: 12px;
  cursor: pointer;
  max-width: 130px;
}
.btn-icon {
  background: none;
  border: none;
  color: var(--vscode-icon-foreground);
  cursor: pointer;
  padding: 3px 5px;
  border-radius: 3px;
  font-size: 14px;
  opacity: 0.8;
}
.btn-icon:hover { background: var(--vscode-toolbar-hoverBackground); opacity: 1; }

/* MESSAGES */
#messages {
  flex: 1;
  overflow-y: auto;
  padding: 10px 8px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
#messages::-webkit-scrollbar { width: 5px; }
#messages::-webkit-scrollbar-thumb { background: var(--vscode-scrollbarSlider-background); border-radius: 3px; }

.msg { display: flex; flex-direction: column; gap: 4px; }
.msg-role {
  font-size: 10px;
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.5px;
  opacity: 0.6;
}
.msg.user .msg-role { color: var(--vscode-charts-blue); }
.msg.assistant .msg-role { color: var(--vscode-charts-green); }

.msg-content {
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
}
.msg.user .msg-bubble {
  background: var(--vscode-input-background);
  border-left: 2px solid var(--vscode-charts-blue);
  padding: 8px 10px;
  border-radius: 0 4px 4px 0;
}
.msg.assistant .msg-bubble {
  padding: 4px 0;
}

/* CODE BLOCKS */
.code-block {
  position: relative;
  margin: 6px 0;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid var(--vscode-panel-border);
}
.code-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 3px 10px;
  background: var(--vscode-editorGroupHeader-tabsBackground);
  font-size: 11px;
  color: var(--vscode-tab-inactiveForeground);
}
.code-actions { display: flex; gap: 4px; }
.code-btn {
  background: none;
  border: 1px solid var(--vscode-panel-border);
  color: var(--vscode-foreground);
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 3px;
  cursor: pointer;
  opacity: 0.8;
}
.code-btn:hover { opacity: 1; background: var(--vscode-toolbar-hoverBackground); }
pre {
  margin: 0;
  padding: 10px;
  background: var(--vscode-editor-background);
  overflow-x: auto;
  font-family: var(--vscode-editor-font-family, 'Courier New', monospace);
  font-size: 12px;
  line-height: 1.5;
}
pre code { background: none; padding: 0; }
code {
  font-family: var(--vscode-editor-font-family, monospace);
  background: var(--vscode-textBlockQuote-background);
  padding: 1px 4px;
  border-radius: 3px;
  font-size: 12px;
}

#streaming-indicator {
  display: none;
  padding: 4px 8px;
  font-size: 11px;
  opacity: 0.7;
  font-style: italic;
}
#streaming-indicator.active { display: flex; align-items: center; gap: 6px; }
.dot { animation: blink 1s infinite; display: inline-block; }
.dot:nth-child(2) { animation-delay: 0.2s; }
.dot:nth-child(3) { animation-delay: 0.4s; }
@keyframes blink { 0%,80%,100%{opacity:0} 40%{opacity:1} }

/* INPUT AREA */
#inputArea {
  border-top: 1px solid var(--vscode-panel-border);
  padding: 8px;
  background: var(--vscode-editor-background);
  flex-shrink: 0;
}
#inputRow { display: flex; gap: 6px; align-items: flex-end; }
#userInput {
  flex: 1;
  background: var(--vscode-input-background);
  color: var(--vscode-input-foreground);
  border: 1px solid var(--vscode-input-border, transparent);
  border-radius: 4px;
  padding: 6px 8px;
  font-family: inherit;
  font-size: 13px;
  resize: none;
  min-height: 36px;
  max-height: 120px;
  line-height: 1.4;
}
#userInput:focus { outline: 1px solid var(--vscode-focusBorder); }
#sendBtn {
  background: var(--vscode-button-background);
  color: var(--vscode-button-foreground);
  border: none;
  border-radius: 4px;
  padding: 6px 12px;
  cursor: pointer;
  font-size: 13px;
  white-space: nowrap;
  height: 36px;
}
#sendBtn:hover { background: var(--vscode-button-hoverBackground); }
#sendBtn:disabled { opacity: 0.5; cursor: not-allowed; }
#stopBtn {
  display: none;
  background: var(--vscode-statusBarItem-errorBackground, #c00);
  color: white;
  border: none;
  border-radius: 4px;
  padding: 6px 10px;
  cursor: pointer;
  font-size: 12px;
  height: 36px;
}
#stopBtn.visible { display: block; }
#hint { font-size: 10px; opacity: 0.5; margin-top: 4px; }

.error-msg {
  color: var(--vscode-errorForeground);
  background: var(--vscode-inputValidation-errorBackground);
  border: 1px solid var(--vscode-inputValidation-errorBorder);
  padding: 6px 10px;
  border-radius: 4px;
  font-size: 12px;
}
#empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  opacity: 0.4;
  gap: 8px;
  font-size: 12px;
  text-align: center;
}
</style>
</head>
<body>

<div id="topbar">
  <select id="sessionSelect" title="Switch session"></select>
  <button class="btn-icon" id="delSessionBtn" title="Delete current session">🗑</button>
  <select id="modelSelect" title="Choose Ollama model"></select>
  <button class="btn-icon" id="refreshModelsBtn" title="Refresh models">↻</button>
</div>

<div id="messages">
  <div id="empty-state">
    <div style="font-size:28px">🤖</div>
    <div><strong>AI Code Agent</strong></div>
    <div>Ask anything. Select code in editor for context.</div>
  </div>
</div>

<div id="streaming-indicator">
  <span class="dot">●</span><span class="dot">●</span><span class="dot">●</span>
  <span>Thinking…</span>
</div>

<div id="inputArea">
  <div id="inputRow">
    <textarea id="userInput" placeholder="Ask a coding question… (Shift+Enter for newline)" rows="1"></textarea>
    <button id="sendBtn">Send</button>
    <button id="stopBtn">■ Stop</button>
  </div>
  <div id="hint">Tip: Select code in editor to include as context</div>
</div>

<script>
const vscode = acquireVsCodeApi();

let currentSessionId = null;
let currentModel = 'codellama';
let isStreaming = false;
let streamBuffer = '';

const messagesEl = document.getElementById('messages');
const inputEl = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const stopBtn = document.getElementById('stopBtn');
const sessionSelect = document.getElementById('sessionSelect');
const modelSelect = document.getElementById('modelSelect');
const streamingIndicator = document.getElementById('streaming-indicator');

// ── Render messages ──────────────────────────
function renderMessages(messages) {
  messagesEl.innerHTML = '';
  if (!messages || messages.length === 0) {
    messagesEl.innerHTML = \`<div id="empty-state">
      <div style="font-size:28px">🤖</div>
      <div><strong>AI Code Agent</strong></div>
      <div>Ask anything. Select code in editor for context.</div>
    </div>\`;
    return;
  }
  messages.forEach(m => appendMessage(m.role, m.content, false));
  scrollToBottom();
}

function appendMessage(role, content, scroll = true) {
  const el = document.createElement('div');
  el.className = 'msg ' + role;

  const roleLabel = document.createElement('div');
  roleLabel.className = 'msg-role';
  roleLabel.textContent = role === 'user' ? '👤 You' : '🤖 Assistant';

  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble';

  const contentEl = document.createElement('div');
  contentEl.className = 'msg-content';
  contentEl.innerHTML = formatContent(content);

  bubble.appendChild(contentEl);
  el.appendChild(roleLabel);
  el.appendChild(bubble);
  messagesEl.appendChild(el);

  if (scroll) scrollToBottom();
  return contentEl;
}

let streamingContentEl = null;

function startStreamMessage() {
  const el = document.createElement('div');
  el.className = 'msg assistant';
  const roleLabel = document.createElement('div');
  roleLabel.className = 'msg-role';
  roleLabel.textContent = '🤖 Assistant';
  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble';
  streamingContentEl = document.createElement('div');
  streamingContentEl.className = 'msg-content';
  bubble.appendChild(streamingContentEl);
  el.appendChild(roleLabel);
  el.appendChild(bubble);
  messagesEl.appendChild(el);
  scrollToBottom();
}

function updateStreamMessage(chunk) {
  if (!streamingContentEl) return;
  streamBuffer += chunk;
  streamingContentEl.innerHTML = formatContent(streamBuffer);
  scrollToBottom();
}

function finalizeStreamMessage() {
  streamBuffer = '';
  streamingContentEl = null;
}

// ── Format content (markdown-lite) ──────────
function formatContent(text) {
  if (!text) return '';

  // Code blocks
  text = text.replace(/\`\`\`(\w*)\n?([\s\S]*?)\`\`\`/g, (_, lang, code) => {
    const langLabel = lang || 'code';
    const escaped = escHtml(code.trimEnd());
    return \`<div class="code-block">
      <div class="code-header">
        <span>\${langLabel}</span>
        <div class="code-actions">
          <button class="code-btn" onclick="copyCode(this)">Copy</button>
          <button class="code-btn" onclick="insertCode(this)">Insert</button>
        </div>
      </div>
      <pre><code data-raw="\${escAttr(code.trimEnd())}">\${escaped}</code></pre>
    </div>\`;
  });

  // Inline code
  text = text.replace(/\`([^\`\n]+)\`/g, '<code>$1</code>');

  // Bold
  text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  // Line breaks
  text = text.replace(/\n/g, '<br>');

  return text;
}

function escHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function escAttr(s) {
  return s.replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function copyCode(btn) {
  const code = btn.closest('.code-block').querySelector('code');
  const raw = code.getAttribute('data-raw') || code.textContent;
  navigator.clipboard.writeText(raw).then(() => {
    btn.textContent = 'Copied!';
    setTimeout(() => btn.textContent = 'Copy', 1500);
  });
}
function insertCode(btn) {
  const code = btn.closest('.code-block').querySelector('code');
  const raw = code.getAttribute('data-raw') || code.textContent;
  vscode.postMessage({ type: 'insertCode', code: raw });
}

function scrollToBottom() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

// ── Session UI ───────────────────────────────
function updateSessionSelect(sessions, currentId) {
  sessionSelect.innerHTML = '';
  if (!sessions.length) {
    const opt = document.createElement('option');
    opt.textContent = 'No sessions';
    sessionSelect.appendChild(opt);
    return;
  }
  sessions.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.name;
    if (s.id === currentId) opt.selected = true;
    sessionSelect.appendChild(opt);
  });
}

sessionSelect.addEventListener('change', () => {
  vscode.postMessage({ type: 'switchSession', id: sessionSelect.value });
});

document.getElementById('delSessionBtn').addEventListener('click', () => {
  if (confirm('Delete this session?')) {
    vscode.postMessage({ type: 'deleteSession', id: currentSessionId });
  }
});

document.getElementById('refreshModelsBtn').addEventListener('click', () => {
  vscode.postMessage({ type: 'refreshModels' });
  document.getElementById('refreshModelsBtn').textContent = '⟳';
  setTimeout(() => document.getElementById('refreshModelsBtn').textContent = '↻', 1000);
});

// ── Model UI ─────────────────────────────────
function updateModels(models, defaultModel, error) {
  modelSelect.innerHTML = '';
  models.forEach(m => {
    const opt = document.createElement('option');
    opt.value = m;
    opt.textContent = m;
    if (m === defaultModel || m === currentModel) opt.selected = true;
    modelSelect.appendChild(opt);
  });
  if (error) {
    modelSelect.style.borderColor = 'orange';
    modelSelect.title = 'Could not connect to Ollama — showing defaults';
  } else {
    modelSelect.style.borderColor = '';
    modelSelect.title = 'Ollama model';
  }
  currentModel = modelSelect.value;
}

modelSelect.addEventListener('change', () => { currentModel = modelSelect.value; });

// ── Send message ─────────────────────────────
function sendMessage() {
  const text = inputEl.value.trim();
  if (!text || isStreaming) return;

  appendMessage('user', text);
  inputEl.value = '';
  inputEl.style.height = 'auto';

  isStreaming = true;
  sendBtn.disabled = true;
  stopBtn.classList.add('visible');
  streamingIndicator.classList.add('active');
  startStreamMessage();

  vscode.postMessage({
    type: 'sendMessage',
    text,
    model: currentModel,
    sessionId: currentSessionId
  });
}

sendBtn.addEventListener('click', sendMessage);
stopBtn.addEventListener('click', () => {
  vscode.postMessage({ type: 'stopStream' });
  finalizeStreamMessage();
  setStreamingState(false);
});

inputEl.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});
inputEl.addEventListener('input', () => {
  inputEl.style.height = 'auto';
  inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
});

function setStreamingState(active) {
  isStreaming = active;
  sendBtn.disabled = active;
  if (active) {
    stopBtn.classList.add('visible');
    streamingIndicator.classList.add('active');
  } else {
    stopBtn.classList.remove('visible');
    streamingIndicator.classList.remove('active');
  }
}

// ── Extension messages ───────────────────────
window.addEventListener('message', e => {
  const msg = e.data;
  switch (msg.type) {
    case 'init':
      currentSessionId = msg.currentId;
      updateSessionSelect(msg.sessions, msg.currentId);
      renderMessages(msg.messages);
      break;

    case 'sessionChanged':
      currentSessionId = msg.currentId;
      updateSessionSelect(msg.sessions, msg.currentId);
      renderMessages(msg.messages);
      break;

    case 'modelsLoaded':
      updateModels(msg.models, msg.defaultModel, msg.error);
      break;

    case 'streamStart':
      setStreamingState(true);
      break;

    case 'streamChunk':
      updateStreamMessage(msg.chunk);
      break;

    case 'streamEnd':
      finalizeStreamMessage();
      setStreamingState(false);
      break;

    case 'streamError':
      finalizeStreamMessage();
      setStreamingState(false);
      const errEl = document.createElement('div');
      errEl.className = 'error-msg';
      errEl.textContent = '⚠ ' + msg.message;
      messagesEl.appendChild(errEl);
      scrollToBottom();
      break;
  }
});

// Notify extension we're ready
vscode.postMessage({ type: 'ready' });
</script>
</body>
</html>`;
}

// ─────────────────────────────────────────────
// ACTIVATE
// ─────────────────────────────────────────────
function activate(context) {
  const sessions = new SessionManager(context);
  const provider = new AIAgentViewProvider(context, sessions);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('aiCodeAgent.chatView', provider, {
      webviewOptions: { retainContextWhenHidden: true }
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('aiCodeAgent.newSession', () => provider.newSession()),
    vscode.commands.registerCommand('aiCodeAgent.clearAllSessions', () => {
      vscode.window.showWarningMessage('Clear all sessions?', 'Yes', 'No').then(answer => {
        if (answer === 'Yes') provider.clearAll();
      });
    })
  );
}

function deactivate() {}

module.exports = { activate, deactivate };
