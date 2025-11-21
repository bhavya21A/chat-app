// RecentChats.jsx
import React from "react";

export default function RecentChats({ chats, onSelectChat }) {
  if (!chats || chats.length === 0)
    return <div className="recent-empty">No recent chats</div>;

  return (
    <div className="recent-chats">
      {chats.map((chat) => (
        <div
          key={chat.key}
          className="recent-item"
          onClick={() => onSelectChat(chat)}
        >
          <div className="recent-name">
            {chat.type === "group" ? chat.name + " (Group)" : chat.name}
          </div>
          <div className="recent-last">{chat.lastMessage}</div>
        </div>
      ))}
    </div>
  );
}
