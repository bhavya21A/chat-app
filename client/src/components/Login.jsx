// Login.jsx
import React, { useState } from "react";

export default function Login({ onSubmit }) {
  const [name, setName] = useState("");

  const handleEnter = () => {
    if (!name.trim()) return;
    onSubmit(name.trim());
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <h2 className="title">Welcome</h2>
        <p className="subtitle">Enter your name to join the chat</p>

        <input
          className="login-input"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <button className="login-btn" onClick={handleEnter}>
          Enter Chat
        </button>
      </div>
    </div>
  );
}
