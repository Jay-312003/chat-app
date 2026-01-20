const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

/* ===============================
   MONGODB CONNECT
   =============================== */
mongoose
  .connect(
    "mongodb+srv://jay_db_user:Jay%402003@cluster0.vetmnht.mongodb.net/chatapp"
  )
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB error:", err.message));


/* ===============================
   SCHEMA
   =============================== */
const messageSchema = new mongoose.Schema({
  name: String,
  message: String,
  time: {
    type: Date,
    default: Date.now,
  },
  system: {
    type: Boolean,
    default: false,
  },
});

const Message = mongoose.model("Message", messageSchema);

/* ===============================
   SOCKET
   =============================== */
io.on("connection", async (socket) => {
  console.log("User connected");

  const oldMessages = await Message.find().sort({ time: 1 });
  socket.emit("previousMessages", oldMessages);

  socket.on("join", async (name) => {
    socket.username = name;

    const joinMsg = new Message({
      name: "System",
      message: `${name} joined the chat`,
      system: true,
    });

    await joinMsg.save();
    io.emit("chat", joinMsg);
  });

  socket.on("chat", async (data) => {
    const newMessage = new Message(data);
    await newMessage.save();
    io.emit("chat", newMessage);
  });

  socket.on("disconnect", async () => {
    if (socket.username) {
      const leaveMsg = new Message({
        name: "System",
        message: `${socket.username} left the chat`,
        system: true,
      });

      await leaveMsg.save();
      io.emit("chat", leaveMsg);
    }
  });
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});