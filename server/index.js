// index.js
require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

// maps and storage
let users = {};        // socketId -> username
let onlineUsers = {};  // username -> socketId
let messages = [];     // private messages: { id, from, to, text, createdAt }
let groupMessages = []; // group messages: { id, group, from, text, createdAt }
let groups = {};       // groupName -> { name, creator, members: [username] }

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  socket.on("join", ({ username }) => {
    users[socket.id] = username;
    onlineUsers[username] = socket.id;

    // join user to any groups they are a member of
    for (const gName of Object.keys(groups)) {
      if (groups[gName].members.includes(username)) {
        socket.join(`group:${gName}`);
      }
    }

    io.emit("onlineUsers", Object.keys(onlineUsers));
    io.emit("groupList", Object.values(groups).map(g => ({ name: g.name, creator: g.creator })));
  });

  // create a group (creator + initialMembers array)
  socket.on("createGroup", ({ groupName, creator, initialMembers = [] }) => {
    if (!groupName) return socket.emit("error", "Group name required");
    if (groups[groupName]) return socket.emit("error", "Group already exists");

    groups[groupName] = {
      name: groupName,
      creator,
      members: Array.from(new Set([creator, ...initialMembers])),
    };

    // make existing online members join the socket.io room
    groups[groupName].members.forEach((username) => {
      const sId = onlineUsers[username];
      if (sId) io.sockets.sockets.get(sId)?.join(`group:${groupName}`);
    });

    io.emit("groupList", Object.values(groups).map(g => ({ name: g.name, creator: g.creator })));
  });

  // add a member to an existing group
  socket.on("addGroupMember", ({ groupName, username }) => {
    const g = groups[groupName];
    if (!g) return socket.emit("error", "Group not found");
    if (!g.members.includes(username)) {
      g.members.push(username);
      const sId = onlineUsers[username];
      if (sId) io.sockets.sockets.get(sId)?.join(`group:${groupName}`);
      io.emit("groupList", Object.values(groups).map(g => ({ name: g.name, creator: g.creator })));
    }
  });

  // client requests loadMessages for private OR group
  socket.on("loadMessages", ({ me, chatUser }) => {
    if (!chatUser) {
      socket.emit("messages", []); // nothing selected
      return;
    }

    // if chatUser is a group (we'll encode as { type: 'group', name })
    if (chatUser.type === "group") {
      const groupName = chatUser.name;
      const history = groupMessages.filter((m) => m.group === groupName);
      socket.emit("messages", history);
      return;
    }

    // private 1:1
    const other = chatUser; // string username
    const history = messages.filter(
      (m) =>
        (m.from === me && m.to === other) ||
        (m.from === other && m.to === me)
    );
    socket.emit("messages", history);
  });

  // handle private messages
  socket.on("privateMessage", (msg) => {
    const message = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      from: msg.from,
      to: msg.to,
      text: msg.text,
      createdAt: new Date().toISOString(),
    };
    messages.push(message);

    const receiverSocket = onlineUsers[msg.to];
    if (receiverSocket) {
      io.to(receiverSocket).emit("privateMessage", message);
    }

    // send back to sender
    socket.emit("privateMessage", message);
  });

  // handle group messages
  socket.on("groupMessage", ({ groupName, from, text }) => {
    if (!groups[groupName]) return socket.emit("error", "Group not found");

    const gm = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      group: groupName,
      from,
      text,
      createdAt: new Date().toISOString(),
    };
    groupMessages.push(gm);

    // emit to room
    io.to(`group:${groupName}`).emit("groupMessage", gm);
  });

  // typing events (private or group)
  socket.on("typing", ({ from, to, isTyping, type }) => {
    if (type === "group") {
      io.to(`group:${to}`).emit("typing", { from, isTyping, type: "group", group: to });
    } else {
      const receiverSocket = onlineUsers[to];
      if (receiverSocket) {
        io.to(receiverSocket).emit("typing", { from, isTyping, type: "private" });
      }
    }
  });

  socket.on("disconnect", () => {
    const username = users[socket.id];
    delete users[socket.id];
    delete onlineUsers[username];

    console.log("User left:", username);
    io.emit("onlineUsers", Object.keys(onlineUsers));
  });
});

server.listen(4000, () => console.log("Server running on port 4000"));
