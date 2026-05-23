const express = require("express");
const Task = require("../models/Task");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// Get all tasks
router.get("/", authMiddleware, async (req, res) => {
  try {
    const { status, priority, assignedTo, category } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignedTo) filter.assignedTo = { $regex: assignedTo, $options: "i" };
    if (category) filter.category = category;

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Error fetching tasks." });
  }
});

// Create task
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, description, assignedTo, priority, category, dueDate, approvalRequired } = req.body;

    if (!title || !assignedTo) {
      return res.status(400).json({ message: "Title and assignedTo are required." });
    }

    const task = new Task({
      title,
      description,
      assignedTo,
      assignedBy: req.user.name || req.user.email,
      priority: priority || "medium",
      category: category || "general",
      dueDate: dueDate ? new Date(dueDate) : undefined,
      approvalRequired: approvalRequired || false,
      approvalStatus: approvalRequired ? "pending" : "none",
    });

    await task.save();

    const io = req.app.get("io");
    if (io) io.emit("task-created", task);

    res.status(201).json(task);
  } catch (err) {
    console.error("Task create error:", err);
    res.status(500).json({ message: "Error creating task." });
  }
});

// Update task status/details
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const updates = req.body;

    if (updates.status === "completed" && !updates.completedAt) {
      updates.completedAt = new Date();
    }

    const task = await Task.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!task) return res.status(404).json({ message: "Task not found." });

    const io = req.app.get("io");
    if (io) io.emit("task-updated", task);

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: "Error updating task." });
  }
});

// Add comment to task
router.post("/:id/comment", authMiddleware, async (req, res) => {
  try {
    const { text } = req.body;
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: { author: req.user.name || req.user.email, text } } },
      { new: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: "Error adding comment." });
  }
});

// Approve/reject task
router.put("/:id/approve", authMiddleware, async (req, res) => {
  try {
    const { action } = req.body; // "approved" or "rejected"
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { approvalStatus: action, approvedBy: req.user.name || req.user.email },
      { new: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found." });

    const io = req.app.get("io");
    if (io) io.emit("task-approved", task);

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: "Error approving task." });
  }
});

// Delete task
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: "Task deleted." });
  } catch (err) {
    res.status(500).json({ message: "Error deleting task." });
  }
});

// Dashboard stats
router.get("/stats/summary", authMiddleware, async (req, res) => {
  try {
    const [total, pending, inProgress, completed, overdue] = await Promise.all([
      Task.countDocuments(),
      Task.countDocuments({ status: "pending" }),
      Task.countDocuments({ status: "in-progress" }),
      Task.countDocuments({ status: "completed" }),
      Task.countDocuments({ status: { $ne: "completed" }, dueDate: { $lt: new Date() } }),
    ]);
    res.json({ total, pending, inProgress, completed, overdue });
  } catch (err) {
    res.status(500).json({ message: "Error fetching stats." });
  }
});

module.exports = router;
