const mongoose = require("mongoose");

const chatLogSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    userEmail: { type: String },
    messages: [
      {
        role: { type: String, enum: ["user", "assistant"], required: true },
        content: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
      },
    ],
    sessionId: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ChatLog", chatLogSchema);
