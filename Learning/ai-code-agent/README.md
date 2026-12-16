# 🤖 AI Code Agent — VS Code Extension (Ollama)

Personal AI coding assistant with **unlimited free tokens** powered by Ollama (runs 100% locally).

---

## ✅ Features
- 💬 **Persistent sessions** — chat history saved across VS Code restarts
- 🔄 **Multiple sessions** — switch between different conversations
- ⚡ **Streaming responses** — see tokens appear in real time
- 📋 **Editor context** — select code in editor, it auto-attaches to your question
- 📥 **Insert to editor** — click "Insert" on any code block to paste directly
- 🛑 **Stop streaming** — cancel mid-response
- 🔀 **Model switcher** — switch between any installed Ollama model

---

## 🚀 Setup (5 steps)

### Step 1 — Install Ollama
```
https://ollama.com/download
```
Download and install for Windows / Mac / Linux.

### Step 2 — Pull a coding model
Open terminal and run:
```bash
# Best for code (recommended):
ollama pull codellama

# OR larger, smarter:
ollama pull deepseek-coder:6.7b

# OR general purpose:
ollama pull llama3
```

### Step 3 — Install extension dependencies
```bash
cd ai-code-agent
npm install   # (no dependencies needed — uses Node built-ins)
```

### Step 4 — Install the extension in VS Code

**Option A — Development mode (instant):**
1. Open the `ai-code-agent` folder in VS Code
2. Press `F5` → Opens a new VS Code window with the extension loaded

**Option B — Install as .vsix (permanent):**
```bash
# Install vsce tool
npm install -g @vscode/vsce

# Package the extension
vsce package

# Install it
code --install-extension ai-code-agent-1.0.0.vsix
```

### Step 5 — Open the panel
Click the **robot icon 🤖** in the VS Code Activity Bar (left sidebar).

---

## 🎮 Usage

| Action | How |
|--------|-----|
| Ask a question | Type in the input box, press Enter |
| Include selected code | Select code in editor, then ask your question |
| New session | Click `+` button in panel header |
| Switch session | Use the dropdown at the top |
| Delete session | Click 🗑 button |
| Insert code to editor | Click "Insert" on any code block |
| Copy code | Click "Copy" on any code block |
| Stop streaming | Click "■ Stop" button |
| Change model | Use model dropdown (auto-fetches from Ollama) |

---

## ⚙️ Settings

In VS Code settings (`Ctrl+,`), search for **AI Code Agent**:

| Setting | Default | Description |
|---------|---------|-------------|
| `aiCodeAgent.ollamaUrl` | `http://localhost:11434` | Ollama server URL |
| `aiCodeAgent.defaultModel` | `codellama` | Default model |

---

## 🧠 Recommended Models

| Model | Size | Best For |
|-------|------|----------|
| `codellama` | 4GB | General coding |
| `deepseek-coder:6.7b` | 4GB | Code generation |
| `deepseek-coder:33b` | 19GB | Best quality code |
| `llama3` | 4.7GB | General + code |
| `mistral` | 4GB | Fast + smart |

---

## 🆓 Why Ollama = Unlimited Tokens
- Runs entirely on **your machine** — no internet needed
- **No API key**, no account, no rate limits
- **No cost ever** — your GPU/CPU does the work
- Data stays **100% private** on your computer
