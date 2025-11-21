// Sidebar.jsx
import React, { useState } from "react";
import UserItem from "./UserItem";
import RecentChats from "./RecentChats";

export default function Sidebar({
  users,
  me,
  onSelectChat,
  recent,
  groups,
  onSelectGroup,
  socket
}) {
  const [showCreate, setShowCreate] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [members, setMembers] = useState("");

  // Avatar generator
  const getAvatar = (username) => {
    const initials = username[0]?.toUpperCase();
    const color =
      "#" + ((username.charCodeAt(0) * 123456) % 0xffffff).toString(16);
    return { initials, color };
  };

  const avatar = getAvatar(me);

  const createGroup = () => {
    if (!groupName.trim()) return;

    const memberArray = members
      .split(",")
      .map((m) => m.trim())
      .filter((m) => m);

    socket.emit("createGroup", {
      groupName,
      creator: me,
      initialMembers: memberArray,
    });

    setGroupName("");
    setMembers("");
    setShowCreate(false);
  };

  return (
    <div className="sidebar">

      {/* Username + Avatar at top */}
      <div className="profile-header">
        <div
          className="profile-avatar"
          style={{ backgroundColor: avatar.color }}
        >
          {avatar.initials}
        </div>
        <div className="profile-name">{me}</div>
      </div>

      {/* Create Group Button */}
      <button
        className="create-group-btn"
        onClick={() => setShowCreate(true)}
      >
        + Create Group
      </button>

      {showCreate && (
        <div className="group-create-box">
          <h4>Create Group</h4>

          <input
            placeholder="Group Name"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
          />

          <input
            placeholder="Members (comma separated)"
            value={members}
            onChange={(e) => setMembers(e.target.value)}
          />

          <button className="create-btn" onClick={createGroup}>
            Create
          </button>

          <button
            className="cancel-btn"
            onClick={() => setShowCreate(false)}
          >
            Cancel
          </button>
        </div>
      )}

      <RecentChats
        chats={recent}
        onSelectChat={(item) => {
          if (item.type === "group") onSelectGroup(item.name);
          else onSelectChat(item.name);
        }}
      />

      <h3>Online Users</h3>
      <div className="user-list">
        {users
          .filter((u) => u !== me)
          .map((u) => (
            <UserItem key={u} username={u} onSelect={() => onSelectChat(u)} />
          ))}
      </div>

      <h3>Groups</h3>
      <div className="group-list">
        {groups.map((g) => (
          <div
            key={g.name}
            className="group-item"
            onClick={() => onSelectGroup(g.name)}
          >
            {g.name}
          </div>
        ))}
      </div>
    </div>
  );
}
