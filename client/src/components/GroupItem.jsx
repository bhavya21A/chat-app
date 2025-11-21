// GroupItem.jsx
import React from "react";

export default function GroupItem({ name, onSelect }) {
  return (
    <div className="group-item" onClick={onSelect}>
      <div className="group-icon">👥</div>
      <div className="group-name">{name}</div>
    </div>
  );
}
