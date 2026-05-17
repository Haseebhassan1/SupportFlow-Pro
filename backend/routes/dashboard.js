const express = require("express");
const router = express.Router();

const Ticket = require("../models/Ticket");
const auth = require("../middleware/auth");

// 🔥 DASHBOARD STATS (USER + ADMIN)
router.get("/stats", auth, async (req, res) => {
  try {
    let filter = {};

    // 👤 USER → only his data
    if (req.user.role !== "admin") {
      filter.userId = req.user.id;
    }

    const total = await Ticket.countDocuments(filter);
    const open = await Ticket.countDocuments({ ...filter, status: "Open" });
    const inProgress = await Ticket.countDocuments({ ...filter, status: "In Progress" });
    const resolved = await Ticket.countDocuments({ ...filter, status: "Resolved" });

    res.json({
      totalTickets: total,
      openTickets: open,
      inProgressTickets: inProgress,
      resolvedTickets: resolved
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;