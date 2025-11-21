// TypingIndicator.jsx
import React from "react";

export default function TypingIndicator({ user }) {
  if (!user) return null;

  return (
    <div className="typing-indicator">
      <span>{user} is typing</span>
      <div className="dot-flash">
        <div></div><div></div><div></div>
      </div>
    </div>
  );
}
