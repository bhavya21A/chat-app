// MessageList.jsx
import React from "react";

export default function MessageList({ messages, me, isGroup }) {
  return (
    <div className="messages">
      {messages.map((m) => (
        <div key={m.id} className={`message ${m.from === me ? "me" : ""}`}>
          {isGroup && <div className="meta-sender">{m.from}</div>}
          <div className="meta">
            {isGroup ? m.from : m.username} • {new Date(m.createdAt).toLocaleTimeString()}
          </div>
          <div className="text">{m.text}</div>
        </div>
      ))}
    </div>
  );
}
