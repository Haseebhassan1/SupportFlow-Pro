const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema({
  title: String,
  description: String,
  status: {
    type: String,
    default: "Open",
    enum: ["Open", "In Progress", "Resolved"]
  },
  priority: {
    type: String,
    default: "Low"
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// 🔥 IMPORTANT FIX (prevents overwrite error)
module.exports =
  mongoose.models.Ticket || mongoose.model("Ticket", ticketSchema);