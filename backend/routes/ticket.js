const express = require("express");
const router = express.Router();

const Ticket = require("../models/Ticket");
const auth = require("../middleware/auth");

router.get("/", auth, async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { userId: req.user.id };
    const tickets = await Ticket.find(filter)
      .sort({ createdAt: -1 })
      .populate("userId", "name email");
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const { title, description, priority = "Medium" } = req.body;
    if (!title || !description) {
      return res.status(400).json({ msg: "Title and description are required." });
    }

    const ticket = new Ticket({
      title,
      description,
      priority,
      userId: req.user.id
    });

    await ticket.save();
    await ticket.populate("userId", "name email");

    res.status(201).json(ticket);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", auth, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ msg: "Ticket not found." });

    if (req.user.role !== "admin" && ticket.userId.toString() !== req.user.id) {
      return res.status(403).json({ msg: "Not authorized." });
    }

    const updates = {};
    ["title", "description", "priority", "status"].forEach((field) => {
      if (req.body[field]) updates[field] = req.body[field];
    });

    const updatedTicket = await Ticket.findByIdAndUpdate(req.params.id, updates, {
      new: true,
    }).populate("userId", "name email");

    res.json(updatedTicket);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ msg: "Ticket not found." });

    if (req.user.role !== "admin" && ticket.userId.toString() !== req.user.id) {
      return res.status(403).json({ msg: "Not authorized." });
    }

    await ticket.remove();
    res.json({ msg: "Ticket deleted." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;