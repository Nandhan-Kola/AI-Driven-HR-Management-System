require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const http = require("http");
const { Server } = require("socket.io");

const authRoutes = require("./routes/authRoutes");
const { router: shortlistRoutes } = require("./routes/shortlistRoutes");
const chatbotRoutes = require("./routes/chatbotRoutes");
const taskRoutes = require("./routes/taskRoutes");
const blockchainRoutes = require("./routes/blockchainRoutes");
const emailRoutes = require("./routes/emailRoutes");
const candidateRoutes = require("./routes/candidateRoutes");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || "http://localhost:3000", methods: ["GET", "POST", "PUT", "DELETE"] },
});

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/resume", shortlistRoutes);
app.use("/api/chatbot", chatbotRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/blockchain", blockchainRoutes);
app.use("/api/email", emailRoutes);
app.use("/api/candidates", candidateRoutes);

// Health check
app.get("/api/health", (req, res) =>
  res.json({ status: "OK", message: "AI HR System Running", timestamp: new Date() })
);

// Socket.IO for real-time updates
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("join-room", (room) => socket.join(room));

  socket.on("disconnect", () => console.log("Client disconnected:", socket.id));
});

app.set("io", io);

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
    server.listen(process.env.PORT || 5000, () => {
      console.log(`🚀 Server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

module.exports = { app, io };
