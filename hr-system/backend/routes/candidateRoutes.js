const express = require("express");
const Candidate = require("../models/Candidate");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// Get all candidates
router.get("/", authMiddleware, async (req, res) => {
  try {
    const { status, minScore } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (minScore) filter.matchScore = { $gte: Number(minScore) };

    const candidates = await Candidate.find(filter).sort({ matchScore: -1, createdAt: -1 });
    res.json(candidates);
  } catch (err) {
    res.status(500).json({ message: "Error fetching candidates." });
  }
});

// Update candidate status
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!candidate) return res.status(404).json({ message: "Candidate not found." });
    res.json(candidate);
  } catch (err) {
    res.status(500).json({ message: "Error updating candidate." });
  }
});

// Delete candidate
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    await Candidate.findByIdAndDelete(req.params.id);
    res.json({ message: "Candidate deleted." });
  } catch (err) {
    res.status(500).json({ message: "Error deleting candidate." });
  }
});

// Dashboard stats
router.get("/stats/summary", authMiddleware, async (req, res) => {
  try {
    const [total, shortlisted, rejected, hired, interviewScheduled] = await Promise.all([
      Candidate.countDocuments(),
      Candidate.countDocuments({ status: "shortlisted" }),
      Candidate.countDocuments({ status: "rejected" }),
      Candidate.countDocuments({ status: "hired" }),
      Candidate.countDocuments({ status: "interview_scheduled" }),
    ]);
    const avgScore = await Candidate.aggregate([{ $group: { _id: null, avg: { $avg: "$matchScore" } } }]);
    res.json({
      total,
      shortlisted,
      rejected,
      hired,
      interviewScheduled,
      avgScore: Math.round(avgScore[0]?.avg || 0),
    });
  } catch (err) {
    res.status(500).json({ message: "Error fetching stats." });
  }
});

module.exports = router;
