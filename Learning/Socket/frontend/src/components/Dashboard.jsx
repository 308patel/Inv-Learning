import { useState, useEffect, useRef } from "react";
import {
  LogOut,
  Send,
  MessageSquare,
  Shield,
  User,
  Bot,
  Wifi,
  WifiOff,
  Terminal,
  Users,
  Plus,
  LogIn,
  LogOut as LeaveIcon,
  Info,
  Trash,
  UserMinus,
  CircleX,
  UserRoundX,
} from "lucide-react";
import { io } from "socket.io-client";
import { API_BASE_URL } from "../config";

// Helper to generate realistic but purely dummy member details
const getDummyMemberDetails = (member) => {
  if (!member) return null;
  // Deterministic email based on member name
  const cleanName = member.user.name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const email = `${member.user.email || "user"}@co-sync.com`;

  // Deterministic selector based on member name hash
  let hash = 0;
  for (let i = 0; i < member.user.name.length; i++) {
    hash += member.user.name.charCodeAt(i);
  }

  const joinDay = (hash % 28) + 1;
  const joinMonthIndex = hash % 12;
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const joinedDate = `${months[joinMonthIndex]} ${joinDay}, 2025`;

  const status =
    hash % 3 === 0 ? "Online" : hash % 3 === 1 ? "Away" : "Offline";

  // Dummy common groups list
  const commonGroupTemplates = member.commonGroups;

  // Every member will share 2 to 4 groups deterministically
  const groupCount = member.commonGroups.length;
  const commonGroups = [];
  for (let i = 0; i < groupCount; i++) {
    const idx = (hash + i) % commonGroupTemplates.length;
    if (!commonGroups.find((g) => g.id === commonGroupTemplates[idx].id)) {
      commonGroups.push(commonGroupTemplates[idx]);
    }
  }

  return {
    name: member.user.name,
    email,
    joinedDate,
    status,
    commonGroups,
  };
};

export default function Dashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("chats"); // "chats" or "groups"
  const [activeItem, setActiveItem] = useState(null); // Active chat/group
  const [groups, setGroups] = useState([]);
  const [messages, setMessages] = useState({});
  const [inputText, setInputText] = useState("");
  const [socketStatus, setSocketStatus] = useState("disconnected");
  const [isTyping, setIsTyping] = useState(false);

  // Modal / Input States
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showJoinGroup, setShowJoinGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupDesc, setNewGroupDesc] = useState("");
  const [joinGroupIdInput, setJoinGroupIdInput] = useState("");

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [selectedMember, setSelectedMember] = useState(null);

  const socketRef = useRef(null);
  const chatEndRef = useRef(null);

  // Mock Contacts
  const contacts = [
    {
      id: "ai-bot",
      name: "Co-Sync AI Assistant",
      role: "AI System Bot",
      isBot: true,
    },
    {
      id: "echo-test",
      name: "Socket Echo service",
      role: "Utility Bot",
      isBot: true,
    },
  ];

  // Load Groups on Mount
  useEffect(() => {
    fetchGroups();
  }, []);

  // Fetch groups and resolve details
  const fetchGroups = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/groups/my-groups`, {
        headers: { Authorization: token },
      });
      const data = await response.json();

      if (
        response.ok &&
        data &&
        data.status === 200 &&
        Array.isArray(data.data)
      ) {
        const resolvedGroups = await Promise.all(
          data.data.map(async (ug) => {
            try {
              const detailRes = await fetch(
                `${API_BASE_URL}/groups/details/${ug.groupId}`,
                {
                  headers: { Authorization: token },
                },
              );
              const detailData = await detailRes.json();
              if (
                detailRes.ok &&
                detailData &&
                detailData.status === 200 &&
                detailData.data
              ) {
                return detailData.data;
              }
              return null;
            } catch (err) {
              console.error(`Error resolving group ${ug.groupId}`, err);
              return null;
            }
          }),
        );
        setGroups(resolvedGroups.filter((g) => g !== null));
      } else {
        setGroups([]);
      }
    } catch (err) {
      console.error("Error fetching groups:", err);
    }
  };

  // Fetch messages of a group via GET /messages/:groupId REST API
  const fetchGroupMessages = async (groupId) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`${API_BASE_URL}/messages/${groupId}`, {
        headers: { Authorization: token },
      });
      const data = await response.json();
      if (
        response.ok &&
        data &&
        data.status === 200 &&
        Array.isArray(data.data)
      ) {
        const formattedMsgs = data.data.map((m) => ({
          id: m.id,
          sender: m.senderId === user.id ? "me" : "them",
          text: m.text,
          senderName: m.User?.name || "User",
          senderId: m.senderId,
          timestamp: new Date(m.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        }));
        setMessages((prev) => ({
          ...prev,
          [groupId]: formattedMsgs,
        }));
      }
    } catch (err) {
      console.error("Error retrieving messages:", err);
    }
  };

  // Trigger loading message history when selecting a group
  useEffect(() => {
    if (activeItem && activeTab === "groups") {
      fetchGroupMessages(activeItem.id);
    }
  }, [activeItem, activeTab]);

  // Initialize socket.io connection
  useEffect(() => {
    const token = localStorage.getItem("token");

    socketRef.current = io(API_BASE_URL, {
      query: { token },
      transports: ["websocket", "polling"],
      reconnectionAttempts: 5,
      timeout: 10000,
    });

    const socket = socketRef.current;

    socket.on("connect", () => {
      setSocketStatus("connected");
    });

    socket.on("disconnect", () => {
      setSocketStatus("disconnected");
    });

    socket.on("connect_error", () => {
      setSocketStatus("error");
    });

    socket.on("message", (msg) => {
      handleIncomingMessage("backend", msg.text);
    });

    // Listen for real-time group messages
    socket.on("groupMessage", ({ groupId, message }) => {
      const newMsg = {
        id: message.id,
        sender: message.senderId === user.id ? "me" : "them",
        text: message.text,
        senderName: message.User?.name || "User",
        timestamp: new Date(message.createdAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages((prev) => {
        const currentList = prev[groupId] || [];
        if (currentList.some((m) => m.id === message.id)) {
          return prev;
        }
        return {
          ...prev,
          [groupId]: [...currentList, newMsg],
        };
      });
    });

    // Listen for real-time message deletions
    socket.on("messageDeleted", ({ messageId, groupId }) => {
      setMessages((prev) => {
        const currentList = prev[groupId] || [];
        return {
          ...prev,
          [groupId]: currentList.filter((m) => m.id !== messageId),
        };
      });
    });

    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, [user.id]);

  // Scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeItem, isTyping]);

  const handleIncomingMessage = (itemId, text) => {
    const newMsg = {
      id: Date.now(),
      sender: "them",
      text,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => ({
      ...prev,
      [itemId]: [...(prev[itemId] || []), newMsg],
    }));
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activeItem) return;

    const userMessageText = inputText;
    const itemId = activeItem.id;

    // For direct chats / bots, append locally and handle mock response
    if (activeTab === "chats") {
      const newMsg = {
        id: Date.now(),
        sender: "me",
        text: userMessageText,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages((prev) => ({
        ...prev,
        [itemId]: [...(prev[itemId] || []), newMsg],
      }));

      setInputText("");

      if (socketRef.current && socketStatus === "connected") {
        socketRef.current.emit("chatMessage", {
          to: itemId,
          message: userMessageText,
          isGroup: false,
        });
      }

      if (activeItem.isBot) {
        setIsTyping(true);
        setTimeout(() => {
          setIsTyping(false);
          let botResponse = "";

          if (itemId === "ai-bot") {
            const lowerMsg = userMessageText.toLowerCase();
            if (lowerMsg.includes("hello") || lowerMsg.includes("hi")) {
              botResponse = `Hello ${user.name}! Ask me about real-time sync or groups!`;
            } else if (lowerMsg.includes("group")) {
              botResponse =
                "You can create groups and invite other users. Head to the 'Groups' tab in the sidebar!";
            } else {
              botResponse = `Echoing: "${userMessageText}". Let's build something awesome.`;
            }
          } else if (itemId === "echo-test") {
            botResponse = `[Echo]: ${userMessageText}`;
          }

          handleIncomingMessage(itemId, botResponse);
        }, 1000);
      }
    } else {
      // Group message logic: call the POST REST API to send!
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(`${API_BASE_URL}/messages/send`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: token,
          },
          body: JSON.stringify({ groupId: itemId, text: userMessageText }),
        });
        const data = await response.json();

        if (response.ok && data && data.status === 200 && data.data) {
          // Format and append local message
          const newMsg = {
            id: data.data.id,
            sender: "me",
            text: data.data.text,
            senderName: user.name,
            senderId: user.id,
            timestamp: new Date(data.data.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          };

          setMessages((prev) => ({
            ...prev,
            [itemId]: [...(prev[itemId] || []), newMsg],
          }));

          setInputText("");

          // Broadcast to other room members via Socket
          if (socketRef.current && socketStatus === "connected") {
            socketRef.current.emit("chatMessage", {
              to: itemId,
              message: data.message,
              isGroup: true,
            });
          }
        } else {
          setErrorMsg(data.error || "Failed to send message.");
          setTimeout(() => setErrorMsg(""), 3000);
        }
      } catch (err) {
        console.error("Error sending group message:", err);
        setErrorMsg("Failed to send message: network error.");
        setTimeout(() => setErrorMsg(""), 3000);
      }
    }
  };

  // Create Group Flow
  const handleCreateGroup = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    const token = localStorage.getItem("token");

    if (!newGroupName || !newGroupDesc) {
      setErrorMsg("Please fill in all group details.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/groups/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
        body: JSON.stringify({ name: newGroupName, description: newGroupDesc }),
      });
      const data = await response.json();

      if (!response.ok || (data && data.status !== 200)) {
        throw new Error(
          (data && (data.error || data.message)) || "Failed to create group.",
        );
      }

      const createdGroup = data.data;

      // Automatically join the newly created group so it is linked
      await fetch(`${API_BASE_URL}/groups/join/${createdGroup.id}`, {
        method: "POST",
        headers: { Authorization: token },
      });

      // Let Socket know we joined a new room
      if (socketRef.current) {
        socketRef.current.emit("joinRoom", { groupId: createdGroup.id });
      }

      setSuccessMsg("Group created and joined successfully!");
      setNewGroupName("");
      setNewGroupDesc("");

      setTimeout(() => {
        setShowCreateGroup(false);
        setSuccessMsg("");
        fetchGroups();
      }, 1200);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  // Join Group Flow
  const handleJoinGroup = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    const token = localStorage.getItem("token");

    if (!joinGroupIdInput) {
      setErrorMsg("Please enter a valid Group ID.");
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/groups/join/${joinGroupIdInput}`,
        {
          method: "POST",
          headers: { Authorization: token },
        },
      );
      const data = await response.json();

      if (!response.ok || (data && data.status !== 200)) {
        throw new Error(
          (data && (data.error || data.message)) ||
            "Failed to join group. Verify the Group ID.",
        );
      }

      // Let Socket know we joined the new room
      if (socketRef.current) {
        socketRef.current.emit("joinRoom", { groupId: joinGroupIdInput });
      }

      setSuccessMsg("Joined group successfully!");
      setJoinGroupIdInput("");

      setTimeout(() => {
        setShowJoinGroup(false);
        setSuccessMsg("");
        fetchGroups();
      }, 1200);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  // Leave Group Flow
  const handleLeaveGroup = async (groupId) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`${API_BASE_URL}/groups/leave/${groupId}`, {
        method: "DELETE",
        headers: { Authorization: token },
      });
      const data = await response.json();
      if (!response.ok || (data && data.status !== 200)) {
        throw new Error(
          (data && (data.error || data.message)) || "Failed to leave group.",
        );
      }

      // Let Socket know we left the room
      if (socketRef.current) {
        socketRef.current.emit("leaveRoom", { groupId });
      }

      setActiveItem(null);
      fetchGroups();
    } catch (err) {
      console.error("Error leaving group:", err);
    }
  };

  // Delete Group Flow
  const handleDeleteGroup = async (groupId) => {
    if (
      !confirm(
        "Are you sure you want to delete this group? All messages and memberships will be permanently deleted.",
      )
    ) {
      return;
    }
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`${API_BASE_URL}/groups/delete/${groupId}`, {
        method: "DELETE",
        headers: { Authorization: token },
      });
      const data = await response.json();
      if (!response.ok || (data && data.status !== 200)) {
        throw new Error(
          (data && (data.error || data.message)) || "Failed to delete group.",
        );
      }

      // Let Socket know the group was deleted
      if (socketRef.current) {
        socketRef.current.emit("leaveRoom", { groupId });
      }

      setActiveItem(null);
      fetchGroups();
    } catch (err) {
      console.error("Error deleting group:", err);
      alert(err.message);
    }
  };

  const activeMessages = activeItem ? messages[activeItem.id] || [] : [];

  const getMemebrDetails = async (userId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        API_BASE_URL + "/users/viewProfile/" + userId,
        {
          method: "GET",
          headers: { Authorization: token },
        },
      );
      const data = await response.json();
      if (data && data.status === 200 && data.data && data.data.user) {
        setSelectedMember(data.data);
      }
    } catch (error) {
      console.error("Error fetching member details:", error);
    }
  };

  const removeMemebr = async (memberId, groupId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        API_BASE_URL + "/groups/remove/" + groupId + "/" + memberId,
        {
          method: "DELETE",
          headers: { Authorization: token },
        },
      );
      const data = await response.json();
      if (!response.ok || (data && data.status !== 200)) {
        throw new Error(
          (data && (data.error || data.message)) ||
            "Failed to remove member. Verify the user ID and Group ID.",
        );
      }
      fetchGroups();
      setActiveItem((prev) => ({
        ...prev,
        members: prev.members.filter((member) => member.id !== memberId),
      }));
    } catch (error) {
      console.error("Error removing member:", error);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!activeItem) return;
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_BASE_URL}/messages/delete/${messageId}`,
        {
          method: "DELETE",
          headers: { Authorization: token },
        },
      );
      const data = await response.json();
      if (!response.ok || (data && data.status !== 200)) {
        throw new Error(
          (data && (data.error || data.message)) || "Failed to delete message.",
        );
      }

      // Update local state
      setMessages((prev) => {
        const currentList = prev[activeItem.id] || [];
        return {
          ...prev,
          [activeItem.id]: currentList.filter((m) => m.id !== messageId),
        };
      });

      // Emit to socket so other members get real-time deletion
      if (socketRef.current) {
        socketRef.current.emit("deleteMessage", {
          messageId,
          groupId: activeItem.id,
        });
      }
    } catch (error) {
      console.error("Error deleting message:", error);
    }
  };

  return (
    <div className="app-container">
      <div className="dashboard-grid">
        {/* Sidebar */}
        <div className="sidebar">
          <div className="user-profile-header">
            <div className="avatar">
              {user.name ? user.name.charAt(0).toUpperCase() : <User />}
            </div>
            <div className="user-meta">
              <h3>{user.name || "User"}</h3>
              <p>{user.email}</p>
              <div className="status-badge">
                <span
                  className={`status-indicator ${socketStatus === "connected" ? "online" : "offline"}`}
                />
                <span>Socket: {socketStatus}</span>
              </div>
            </div>
          </div>

          {/* Navigation tabs */}
          <div
            style={{
              display: "flex",
              borderBottom: "1px solid var(--border-color)",
              background: "rgba(0,0,0,0.1)",
            }}
          >
            <button
              className={`form-link`}
              style={{
                flex: 1,
                padding: "14px",
                border: "none",
                background:
                  activeTab === "chats"
                    ? "rgba(255,255,255,0.05)"
                    : "transparent",
                color:
                  activeTab === "chats"
                    ? "var(--accent-primary)"
                    : "var(--text-secondary)",
                fontWeight: "600",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
              }}
              onClick={() => {
                setActiveTab("chats");
                setActiveItem(null);
              }}
            >
              <MessageSquare size={16} />
              Chats
            </button>
            <button
              className={`form-link`}
              style={{
                flex: 1,
                padding: "14px",
                border: "none",
                background:
                  activeTab === "groups"
                    ? "rgba(255,255,255,0.05)"
                    : "transparent",
                color:
                  activeTab === "groups"
                    ? "var(--accent-primary)"
                    : "var(--text-secondary)",
                fontWeight: "600",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
              }}
              onClick={() => {
                setActiveTab("groups");
                setActiveItem(null);
              }}
            >
              <Users size={16} />
              Groups
            </button>
          </div>

          {/* Content Lists */}
          <div className="sidebar-menu">
            {activeTab === "chats" ? (
              <>
                <div className="menu-title">Direct Messages</div>
                {contacts.map((contact) => (
                  <div
                    key={contact.id}
                    className={`contact-item ${activeItem?.id === contact.id ? "active" : ""}`}
                    onClick={() => setActiveItem(contact)}
                  >
                    <div
                      className="avatar"
                      style={{ width: 36, height: 36, fontSize: 14 }}
                    >
                      {contact.isBot ? (
                        <Bot size={18} />
                      ) : (
                        contact.name.charAt(0)
                      )}
                    </div>
                    <div className="user-meta">
                      <h3 style={{ fontSize: 14 }}>{contact.name}</h3>
                      <p style={{ fontSize: 11 }}>{contact.role}</p>
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingRight: "8px",
                  }}
                >
                  <div className="menu-title">My Groups</div>
                  <div style={{ display: "flex", gap: "4px" }}>
                    <button
                      onClick={() => {
                        setShowCreateGroup(true);
                        setShowJoinGroup(false);
                        setErrorMsg("");
                        setSuccessMsg("");
                      }}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "var(--accent-primary)",
                        cursor: "pointer",
                        display: "flex",
                        padding: "4px",
                      }}
                      title="Create Group"
                    >
                      <Plus size={16} />
                    </button>
                    <button
                      onClick={() => {
                        setShowJoinGroup(true);
                        setShowCreateGroup(false);
                        setErrorMsg("");
                        setSuccessMsg("");
                      }}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "var(--accent-primary)",
                        cursor: "pointer",
                        display: "flex",
                        padding: "4px",
                      }}
                      title="Join Group"
                    >
                      <LogIn size={16} />
                    </button>
                  </div>
                </div>

                {groups.length === 0 ? (
                  <div
                    style={{
                      padding: "16px",
                      textAlign: "center",
                      fontSize: "12px",
                      color: "var(--text-secondary)",
                    }}
                  >
                    No groups joined yet. Create or Join a group to begin!
                  </div>
                ) : (
                  groups.map((group) => (
                    <div
                      key={group.id}
                      className={`contact-item ${activeItem?.id === group.id ? "active" : ""}`}
                      onClick={() => setActiveItem(group)}
                    >
                      <div
                        className="avatar"
                        style={{
                          width: 36,
                          height: 36,
                          fontSize: 14,
                          background:
                            "linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-primary) 100%)",
                        }}
                      >
                        <Users
                          size={16}
                          style={{ color: "hsl(var(--hue), 24%, 8%)" }}
                        />
                      </div>
                      <div className="user-meta">
                        <h3 style={{ fontSize: 14 }}>{group.name}</h3>
                        <p style={{ fontSize: 11 }}>ID: {group.id}</p>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}
          </div>

          <div className="sidebar-footer">
            <button className="btn-secondary" onClick={onLogout}>
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        </div>

        {/* Chat / View Area */}
        <div className="chat-area">
          {showCreateGroup && (
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: "rgba(0,0,0,0.8)",
                zIndex: 10,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                padding: "20px",
              }}
            >
              <div className="glass-card" style={{ maxWidth: "400px" }}>
                <h2 style={{ fontSize: "20px", marginBottom: "16px" }}>
                  Create New Group
                </h2>
                {errorMsg && (
                  <div
                    className="alert alert-error"
                    style={{ fontSize: "12px", padding: "8px 12px" }}
                  >
                    {errorMsg}
                  </div>
                )}
                {successMsg && (
                  <div
                    className="alert alert-success"
                    style={{ fontSize: "12px", padding: "8px 12px" }}
                  >
                    {successMsg}
                  </div>
                )}
                <form onSubmit={handleCreateGroup}>
                  <div className="form-group">
                    <label>Group Name</label>
                    <input
                      type="text"
                      className="form-control"
                      style={{ paddingLeft: "14px" }}
                      placeholder="e.g. Design Team"
                      value={newGroupName}
                      onChange={(e) => setNewGroupName(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <input
                      type="text"
                      className="form-control"
                      style={{ paddingLeft: "14px" }}
                      placeholder="Group purpose or description"
                      value={newGroupDesc}
                      onChange={(e) => setNewGroupDesc(e.target.value)}
                    />
                  </div>
                  <div
                    style={{ display: "flex", gap: "10px", marginTop: "24px" }}
                  >
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ flex: 1 }}
                      onClick={() => setShowCreateGroup(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn-primary"
                      style={{ flex: 1 }}
                    >
                      Create
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {showJoinGroup && (
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: "rgba(0,0,0,0.8)",
                zIndex: 10,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                padding: "20px",
              }}
            >
              <div className="glass-card" style={{ maxWidth: "400px" }}>
                <h2 style={{ fontSize: "20px", marginBottom: "16px" }}>
                  Join Group
                </h2>
                {errorMsg && (
                  <div
                    className="alert alert-error"
                    style={{ fontSize: "12px", padding: "8px 12px" }}
                  >
                    {errorMsg}
                  </div>
                )}
                {successMsg && (
                  <div
                    className="alert alert-success"
                    style={{ fontSize: "12px", padding: "8px 12px" }}
                  >
                    {successMsg}
                  </div>
                )}
                <form onSubmit={handleJoinGroup}>
                  <div className="form-group">
                    <label>Group ID</label>
                    <input
                      type="number"
                      className="form-control"
                      style={{ paddingLeft: "14px" }}
                      placeholder="Enter Group ID"
                      value={joinGroupIdInput}
                      onChange={(e) => setJoinGroupIdInput(e.target.value)}
                    />
                  </div>
                  <div
                    style={{ display: "flex", gap: "10px", marginTop: "24px" }}
                  >
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ flex: 1 }}
                      onClick={() => setShowJoinGroup(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn-primary"
                      style={{ flex: 1 }}
                    >
                      Join
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {activeItem ? (
            <>
              {/* Header */}
              <div className="chat-header">
                <div className="chat-title">
                  <div
                    className="avatar"
                    style={{
                      width: 40,
                      height: 40,
                      fontSize: 16,
                      background:
                        activeTab === "groups"
                          ? "linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-primary) 100%)"
                          : undefined,
                    }}
                  >
                    {activeTab === "groups" ? (
                      <Users
                        size={18}
                        style={{ color: "hsl(var(--hue), 24%, 8%)" }}
                      />
                    ) : activeItem.isBot ? (
                      <Bot size={20} />
                    ) : (
                      activeItem.name.charAt(0)
                    )}
                  </div>
                  <div>
                    <h3 style={{ fontSize: 16 }}>{activeItem.name}</h3>
                    <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                      {activeTab === "groups"
                        ? `Group ID: ${activeItem.id}`
                        : activeItem.isBot
                          ? "System Agent"
                          : "Offline"}
                    </p>
                  </div>
                </div>

                <div>
                  {socketStatus === "connected" ? (
                    <Wifi
                      size={18}
                      className="status-indicator online"
                      style={{ boxShadow: "none" }}
                    />
                  ) : (
                    <WifiOff size={18} style={{ color: "var(--text-muted)" }} />
                  )}
                </div>
              </div>

              {/* Chat & Info area */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  flex: 1,
                  minHeight: 0,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    minHeight: 0,
                    overflow: "hidden",
                  }}
                >
                  <div className="chat-messages">
                    {activeMessages.length === 0 ? (
                      <div className="empty-chat-state">
                        <MessageSquare size={48} style={{ strokeWidth: 1.5 }} />
                        <h2>
                          {activeTab === "groups"
                            ? `Welcome to ${activeItem.name}`
                            : "Start a Conversation"}
                        </h2>
                        <p>
                          {activeTab === "groups"
                            ? "This is the start of the group conversation. Messages will sync in real-time to all online members!"
                            : "Send a message to test real-time echo and client-side message parsing!"}
                        </p>
                      </div>
                    ) : (
                      activeMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`message-bubble ${msg.sender === "me" ? "sent" : "received"}`}
                        >
                          {msg.sender === "them" && activeTab === "groups" && (
                            <span
                              className="message-sender"
                              style={{
                                fontSize: "10px",
                                fontWeight: "600",
                                display: "block",
                                color: "var(--accent-primary)",
                                marginBottom: "2px",
                                cursor: "pointer",
                                textDecoration:
                                  "underline decoration-transparent hover:decoration-current",
                                transition: "all 0.2s",
                              }}
                              onClick={() => {
                                getMemebrDetails(msg.senderId);
                              }}
                              title={`View ${msg.senderName}'s Profile`}
                            >
                              {msg.senderName}
                            </span>
                          )}
                          {msg.text}
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              marginTop: "4px",
                              gap: "12px",
                            }}
                          >
                            <span
                              className="message-meta"
                              style={{
                                margin: 0,
                                opacity: 0.7,
                                display: "block",
                              }}
                            >
                              {msg.timestamp}
                            </span>
                            <div
                              style={{ display: "flex", alignItems: "center" }}
                            >
                              {msg.sender === "me" && (
                                <Trash
                                  size={14}
                                  style={{
                                    cursor: "pointer",
                                    color: "rgba(255, 255, 255, 0.65)",
                                    transition: "color 0.2s, transform 0.2s",
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.color = "#ffffff";
                                    e.currentTarget.style.transform =
                                      "scale(1.15)";
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.color =
                                      "rgba(255, 255, 255, 0.65)";
                                    e.currentTarget.style.transform =
                                      "scale(1.0)";
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (
                                      confirm(
                                        "Are you sure you want to delete this message?",
                                      )
                                    ) {
                                      handleDeleteMessage(msg.id);
                                    }
                                  }}
                                  title="Delete Message"
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}

                    {isTyping && (
                      <div
                        className="message-bubble received"
                        style={{
                          padding: "8px 16px",
                          display: "flex",
                          gap: "4px",
                          alignItems: "center",
                        }}
                      >
                        <span
                          style={{
                            fontSize: 12,
                            color: "var(--text-secondary)",
                          }}
                        >
                          typing...
                        </span>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {errorMsg && (
                    <div
                      className="alert alert-error"
                      style={{
                        fontSize: "12px",
                        margin: "10px 20px 0 20px",
                        padding: "8px 12px",
                      }}
                    >
                      {errorMsg}
                    </div>
                  )}

                  <form
                    className="chat-input-area"
                    onSubmit={handleSendMessage}
                  >
                    <div className="chat-input-wrapper">
                      <input
                        type="text"
                        className="chat-control"
                        placeholder={
                          activeTab === "groups"
                            ? `Message ${activeItem.name}...`
                            : "Type a message..."
                        }
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                      />
                    </div>
                    <button type="submit" className="btn-send">
                      <Send size={18} />
                    </button>
                  </form>
                </div>

                {activeTab === "groups" && (
                  <div
                    style={{
                      width: "220px",
                      borderLeft: "1px solid var(--border-color)",
                      padding: "20px",
                      background: "rgba(0,0,0,0.05)",
                      display: "flex",
                      flexDirection: "column",
                      gap: "16px",
                      overflowY: "auto",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        color: "var(--text-primary)",
                      }}
                    >
                      <Info size={16} />
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: "600",
                          textTransform: "uppercase",
                        }}
                      >
                        Group Info
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: "12px",
                        color: "var(--text-secondary)",
                      }}
                    >
                      <span style={{ display: "block", marginBottom: "4px" }}>
                        Created By:
                      </span>
                      <span
                        style={{
                          color: "var(--text-primary)",
                          fontWeight: "500",
                        }}
                      >
                        User ID {activeItem.createdBy}
                      </span>
                    </div>
                    <div
                      style={{
                        borderTop: "1px solid var(--border-color)",
                        paddingTop: "12px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          color: "var(--text-primary)",
                          marginBottom: "8px",
                        }}
                      >
                        <Users size={14} />
                        <span style={{ fontSize: "12px", fontWeight: "600" }}>
                          Members ({activeItem.members?.length || 0})
                        </span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "8px",
                        }}
                      >
                        {activeItem.members?.map((m) => (
                          <div
                            key={m.id}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "8px",
                              padding: "4px 8px",
                              borderRadius: "var(--radius-sm)",
                              transition: "background 0.2s ease",
                            }}
                            className="member-item-hover"
                          >
                            {/* Clickable Area for Member Profile Details */}
                            <div
                              onClick={async () => await getMemebrDetails(m.id)}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                                flex: 1,
                                minWidth: 0,
                              }}
                              title={`View ${m.name}'s Profile`}
                            >
                              <div
                                className="avatar"
                                style={{
                                  width: 24,
                                  height: 24,
                                  fontSize: 10,
                                }}
                              >
                                {m.name.charAt(0).toUpperCase()}
                              </div>
                              <span
                                style={{
                                  fontSize: "12px",
                                  color: "var(--text-secondary)",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {m.name}
                              </span>
                            </div>

                            {/* Clickable Area for Removing Member */}
                            {activeItem.createdBy == user.id &&
                            activeItem.createdBy !== m.id ? (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation(); // Stop click from opening profile details
                                  removeMemebr(
                                    m.UserGroup.userId,
                                    m.UserGroup.groupId,
                                  );
                                }}
                                style={{
                                  background: "transparent",
                                  border: "none",
                                  color: "var(--text-secondary)",
                                  cursor: "pointer",
                                  padding: "4px",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  transition: "color 0.2s ease",
                                }}
                                onMouseEnter={(e) =>
                                  (e.currentTarget.style.color = "var(--error)")
                                }
                                onMouseLeave={(e) =>
                                  (e.currentTarget.style.color =
                                    "var(--text-secondary)")
                                }
                                title={`Remove ${m.name} from group`}
                              >
                                <UserRoundX size={14} />
                              </button>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Leave or Delete Group Action */}
                    <div
                      style={{
                        marginTop: "auto",
                        paddingTop: "12px",
                        borderTop: "1px solid var(--border-color)",
                      }}
                    >
                      {activeItem.createdBy === user.id ? (
                        <button
                          className="btn-secondary"
                          style={{
                            padding: "10px 14px",
                            fontSize: "13px",
                            color: "var(--error)",
                            borderColor: "rgba(255, 75, 75, 0.4)",
                            background: "rgba(255, 75, 75, 0.08)",
                            width: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "6px",
                            borderRadius: "var(--radius-md)",
                          }}
                          onClick={() => handleDeleteGroup(activeItem.id)}
                        >
                          <Trash size={14} />
                          Delete Group
                        </button>
                      ) : (
                        <button
                          className="btn-secondary"
                          style={{
                            padding: "10px 14px",
                            fontSize: "13px",
                            color: "var(--error)",
                            borderColor: "rgba(255, 75, 75, 0.2)",
                            background: "rgba(255, 75, 75, 0.03)",
                            width: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "6px",
                            borderRadius: "var(--radius-md)",
                          }}
                          onClick={() => handleLeaveGroup(activeItem.id)}
                        >
                          <LeaveIcon size={14} />
                          Leave Group
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="empty-chat-state">
              <Terminal
                size={64}
                style={{ strokeWidth: 1.2, marginBottom: 16 }}
              />
              <h2>Welcome to Co-Sync</h2>
              <p style={{ marginBottom: 20 }}>
                Logged in successfully. Select a direct message or toggle the
                sidebar to the Groups tab to create, join, or leave group chats
                in real-time.
              </p>
              <div
                style={{
                  background: "rgba(0,0,0,0.2)",
                  padding: "16px 24px",
                  borderRadius: "12px",
                  border: "1px solid var(--border-color)",
                  textAlign: "left",
                  maxWidth: "440px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "8px",
                  }}
                >
                  <Shield
                    size={16}
                    style={{ color: "var(--accent-primary)" }}
                  />
                  <span
                    style={{
                      fontSize: "13px",
                      fontWeight: "600",
                      color: "var(--text-primary)",
                    }}
                  >
                    Session Security Details
                  </span>
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    color: "var(--text-secondary)",
                    display: "grid",
                    gridTemplateColumns: "80px 1fr",
                    gap: "4px",
                  }}
                >
                  <span>User ID:</span>{" "}
                  <span
                    style={{
                      color: "var(--text-primary)",
                      fontFamily: "monospace",
                    }}
                  >
                    {user.id}
                  </span>
                  <span>Name:</span>{" "}
                  <span style={{ color: "var(--text-primary)" }}>
                    {user.name}
                  </span>
                  <span>Endpoint:</span>{" "}
                  <span
                    style={{
                      color: "var(--text-primary)",
                      fontFamily: "monospace",
                    }}
                  >
                    /users/loggedInUser
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Member Details Popup / Modal */}
      {selectedMember &&
        (() => {
          const details = getDummyMemberDetails(selectedMember);
          return (
            <div
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: "rgba(10, 8, 16, 0.8)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                zIndex: 9999,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                padding: "20px",
                animation: "fadeIn 0.3s ease-out",
              }}
              onClick={() => setSelectedMember(null)}
            >
              <div
                className="glass-card"
                style={{
                  maxWidth: "680px",
                  width: "100%",
                  padding: "32px",
                  borderRadius: "var(--radius-lg)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "24px",
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderBottom: "1px solid var(--border-color)",
                    paddingBottom: "16px",
                  }}
                >
                  <h2
                    style={{
                      fontSize: "20px",
                      fontWeight: "700",
                      background:
                        "linear-gradient(135deg, var(--text-primary) 30%, var(--accent-primary) 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    Member Profile
                  </h2>
                  <button
                    onClick={() => setSelectedMember(null)}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "var(--text-secondary)",
                      cursor: "pointer",
                      fontSize: "18px",
                      padding: "4px 8px",
                      borderRadius: "4px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.2s",
                    }}
                    title="Close"
                  >
                    ✕
                  </button>
                </div>

                {/* Grid content divided into User Details and Common Groups */}
                <div
                  className="popup-grid-layout"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "24px",
                    minHeight: "260px",
                  }}
                >
                  {/* Part 1: User Details */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "16px",
                      borderRight: "1px solid var(--border-color)",
                      paddingRight: "24px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "16px",
                      }}
                    >
                      <div
                        className="avatar"
                        style={{
                          width: "60px",
                          height: "60px",
                          fontSize: "24px",
                          background:
                            "linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)",
                        }}
                      >
                        {details.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3
                          style={{
                            fontSize: "18px",
                            fontWeight: "600",
                            color: "var(--text-primary)",
                          }}
                        >
                          {details.name}
                        </h3>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            marginTop: "4px",
                          }}
                        >
                          <span
                            className={`status-indicator ${details.status === "Online" ? "online" : "offline"}`}
                            style={{ width: "8px", height: "8px" }}
                          />
                          <span
                            style={{
                              fontSize: "11px",
                              color: "var(--text-secondary)",
                            }}
                          >
                            {details.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                        marginTop: "8px",
                      }}
                    >
                      <div>
                        <span
                          style={{
                            display: "block",
                            color: "var(--text-muted)",
                            textTransform: "uppercase",
                            fontSize: "10px",
                            fontWeight: "600",
                            letterSpacing: "0.5px",
                            marginBottom: "2px",
                          }}
                        >
                          Email Address
                        </span>
                        <span
                          style={{
                            color: "var(--text-secondary)",
                            fontSize: "13px",
                          }}
                        >
                          {details.email}
                        </span>
                      </div>

                      <div>
                        <span
                          style={{
                            display: "block",
                            color: "var(--text-muted)",
                            textTransform: "uppercase",
                            fontSize: "10px",
                            fontWeight: "600",
                            letterSpacing: "0.5px",
                            marginBottom: "2px",
                          }}
                        >
                          Role / Designation
                        </span>
                        <span
                          style={{
                            color: "var(--accent-primary)",
                            fontSize: "13px",
                            fontWeight: "500",
                          }}
                        ></span>
                      </div>

                      <div>
                        <span
                          style={{
                            display: "block",
                            color: "var(--text-muted)",
                            textTransform: "uppercase",
                            fontSize: "10px",
                            fontWeight: "600",
                            letterSpacing: "0.5px",
                            marginBottom: "2px",
                          }}
                        >
                          Bio
                        </span>
                        <span
                          style={{
                            color: "var(--text-secondary)",
                            fontSize: "13px",
                            lineHeight: "1.4",
                          }}
                        ></span>
                      </div>

                      <div>
                        <span
                          style={{
                            display: "block",
                            color: "var(--text-muted)",
                            textTransform: "uppercase",
                            fontSize: "10px",
                            fontWeight: "600",
                            letterSpacing: "0.5px",
                            marginBottom: "2px",
                          }}
                        >
                          Member Since
                        </span>
                        <span
                          style={{
                            color: "var(--text-secondary)",
                            fontSize: "13px",
                          }}
                        ></span>
                      </div>
                    </div>
                  </div>

                  {/* Part 2: Common Groups */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "16px",
                    }}
                  >
                    <h4
                      style={{
                        fontSize: "14px",
                        fontWeight: "600",
                        color: "var(--text-primary)",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        margin: 0,
                      }}
                    >
                      <Users
                        size={16}
                        style={{ color: "var(--accent-primary)" }}
                      />
                      Common Groups ({details.commonGroups.length})
                    </h4>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                        overflowY: "auto",
                        maxHeight: "240px",
                        paddingRight: "4px",
                      }}
                    >
                      {details.commonGroups.map((group) => (
                        <div
                          key={group.id}
                          style={{
                            padding: "10px 14px",
                            background: "rgba(255, 255, 255, 0.03)",
                            border: "1px solid var(--border-color)",
                            borderRadius: "var(--radius-md)",
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                          }}
                        >
                          <div
                            className="avatar"
                            style={{
                              width: "32px",
                              height: "32px",
                              fontSize: "12px",
                              flexShrink: 0,
                              background:
                                "linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-primary) 100%)",
                            }}
                          >
                            <Users
                              size={14}
                              style={{ color: "hsl(var(--hue), 24%, 8%)" }}
                            />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <h5
                              style={{
                                fontSize: "13px",
                                fontWeight: "600",
                                color: "var(--text-primary)",
                                margin: 0,
                                textOverflow: "ellipsis",
                                overflow: "hidden",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {group.name}
                            </h5>
                            <p
                              style={{
                                fontSize: "11px",
                                color: "var(--text-secondary)",
                                margin: 0,
                                textOverflow: "ellipsis",
                                overflow: "hidden",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {group.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    borderTop: "1px solid var(--border-color)",
                    paddingTop: "16px",
                  }}
                >
                  <button
                    className="btn-secondary"
                    style={{
                      width: "auto",
                      padding: "10px 24px",
                      fontSize: "14px",
                    }}
                    onClick={() => setSelectedMember(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
    </div>
  );
}
