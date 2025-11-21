// UserItem.jsx
import React from "react";

export default function UserItem({ username, onSelect }) {
  return (
    <div className="user-item" onClick={onSelect}>
      <div className="user-avatar">{username[0].toUpperCase()}</div>
      <div className="user-name">{username}</div>
    </div>
  );
}
