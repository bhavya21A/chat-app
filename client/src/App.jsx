// App.jsx
import React, { useEffect, useState } from "react";
import Login from "./components/Login";
import Chat from "./components/Chat";
import Sidebar from "./components/Sidebar";
import { io } from "socket.io-client";

const SERVER = "http://localhost:4000";

export default function App() {
  const [username, setUsername] = useState("");
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null); // { type: 'private'|'group', name }
  const [recentChats, setRecentChats] = useState([]);
  const [groupList, setGroupList] = useState([]);

  useEffect(() => {
    if (!username) return;

    const s = io(SERVER);
    setSocket(s);

    s.emit("join", { username });

    s.on("onlineUsers", (users) => setOnlineUsers(users));
    s.on("groupList", (groups) => setGroupList(groups)); // {name, creator}
    s.on("connect_error", (err) => console.error("socket connect_error", err));

    return () => s.disconnect();
  }, [username]);

  const openPrivateChat = (user) => {
    setSelectedChat({ type: "private", name: user });
  };

  const openGroupChat = (groupName) => {
    setSelectedChat({ type: "group", name: groupName });
  };

  const updateRecent = (userOrGroup, lastMessage, type = "private") => {
    setRecentChats((prev) => {
      const key = type === "group" ? `group:${userOrGroup}` : `user:${userOrGroup}`;
      const filtered = prev.filter((c) => c.key !== key);
      return [{ key, name: userOrGroup, lastMessage, type }, ...filtered];
    });
  };

  return (
    <div className="app-container">
      {!username ? (
        <Login
          onSubmit={setUsername}
          socket={socket}
          groupList={groupList}
          onCreateGroup={(groupName, initialMembers) => {
            if (socket) socket.emit("createGroup", { groupName, creator: username, initialMembers });
          }}
        />
      ) : (
        <>
          <Sidebar
            users={onlineUsers}
            me={username}
            onSelectChat={openPrivateChat}
            recent={recentChats}
            groups={groupList}
            onSelectGroup={openGroupChat}
            socket={socket}     
          />

          <Chat
            me={username}
            socket={socket}
            chatUser={selectedChat}
            updateRecent={updateRecent}
          />
        </>
      )}
    </div>
  );
}
