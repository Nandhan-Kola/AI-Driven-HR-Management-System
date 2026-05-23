const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    assignedTo: { type: String, required: true },
    assignedBy: { type: String, required: true },
    priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "medium" },
    status: { type: String, enum: ["pending", "in-progress", "review", "completed", "cancelled"], default: "pending" },
    category: {
      type: String,
      enum: ["interview", "onboarding", "performance", "compliance", "general", "payroll"],
      default: "general",
    },
    dueDate: { type: Date },
    completedAt: { type: Date },
    approvalRequired: { type: Boolean, default: false },
    approvalStatus: { type: String, enum: ["none", "pending", "approved", "rejected"], default: "none" },
    approvedBy: { type: String },
    comments: [
      {
        author: String,
        text: String,
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Task", taskSchema);
