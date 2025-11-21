// Chat.jsx
import React, { useEffect, useState, useRef } from "react";
import TypingIndicator from "./TypingIndicator";

export default function Chat({ me, socket, chatUser, updateRecent }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [typingUser, setTypingUser] = useState(null);
  const messagesEndRef = useRef();

  useEffect(() => {
    if (!socket) return;

    socket.on("privateMessage", (msg) => {
      setMessages((prev) => [...prev, msg]);
      updateRecent(msg.from === me ? msg.to : msg.from, msg.text, "private");
    });

    socket.on("groupMessage", (msg) => {
      setMessages((prev) => [...prev, msg]);
      updateRecent(msg.group, msg.text, "group");
    });

    socket.on("typing", (data) => {
      // data can be { from, isTyping, type, group }
      if (data.type === "group") {
        setTypingUser(data.isTyping ? `${data.from} (in ${data.group})` : null);
      } else {
        setTypingUser(data.isTyping ? data.from : null);
      }
    });

    return () => {
      socket.off("privateMessage");
      socket.off("groupMessage");
      socket.off("typing");
    };
  }, [socket, me, updateRecent]);

  // load history when chatUser changes
  useEffect(() => {
    if (!socket || !chatUser) return;

    socket.emit("loadMessages", { me, chatUser: chatUser.type === "group" ? { type: "group", name: chatUser.name } : chatUser.name });

    socket.on("messages", (history) => {
      setMessages(history);
    });

    return () => socket.off("messages");
  }, [socket, chatUser, me]);

  const sendMessage = () => {
    if (!text.trim() || !chatUser) return;

    if (chatUser.type === "group") {
      socket.emit("groupMessage", {
        groupName: chatUser.name,
        from: me,
        text,
      });
    } else {
      socket.emit("privateMessage", {
        from: me,
        to: chatUser.name,
        text,
      });
    }

    // update recent for UI
    updateRecent(chatUser.type === "group" ? chatUser.name : chatUser.name, text, chatUser.type);

    setText("");
    sendTyping(false);
  };

  const sendTyping = (isTyping) => {
    if (!chatUser) return;
    if (chatUser.type === "group") {
      socket.emit("typing", { from: me, to: chatUser.name, isTyping, type: "group" });
    } else {
      socket.emit("typing", { from: me, to: chatUser.name, isTyping, type: "private" });
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUser]);

  if (!chatUser)
    return <div className="chat-placeholder">Select a user or group to start chatting</div>;

  return (
    <div className="chat">
      <div className="chat-header">
        {chatUser.type === "group" ? `${chatUser.name} (Group)` : chatUser.name}
      </div>

      <div className="messages">
        {messages
          .filter((m) => {
            // group messages include m.group
            if (chatUser.type === "group") return m.group === chatUser.name;
            // private messages: m.from, m.to
            return (
              (m.from === me && m.to === chatUser.name) ||
              (m.from === chatUser.name && m.to === me)
            );
          })
          .map((m) => (
            <div
              key={m.id}
              className={m.from === me ? "msg msg-me" : "msg msg-them"}
            >
              {/* show sender for group messages */}
              {chatUser.type === "group" && (
                <div className="msg-sender">{m.from}</div>
              )}
              <div className="msg-text">{m.text}</div>
              <div className="msg-time">
                {new Date(m.createdAt).toLocaleTimeString()}
              </div>
            </div>
          ))}

        <div ref={messagesEndRef}></div>
      </div>

      <TypingIndicator user={typingUser} />

      <div className="composer">
        <input
          value={text}
          placeholder="Type a message..."
          onChange={(e) => {
            setText(e.target.value);
            sendTyping(true);
          }}
          onBlur={() => sendTyping(false)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />

        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}
