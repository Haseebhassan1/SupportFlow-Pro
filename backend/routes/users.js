const express = require("express");
const router = express.Router();

const User = require("../models/User");
const auth = require("../middleware/auth");

router.get("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ msg: "Not authorized." });
    }

    const users = await User.find().select("name email role").sort({ name: 1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("name email role");
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update user profile (own profile only)
router.put("/:id", auth, async (req, res) => {
  try {
    // Only allow users to update their own profile
    if (req.params.id !== req.user.id) {
      return res.status(403).json({ msg: "Not authorized to update this profile." });
    }

    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ msg: "Name and email are required." });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ msg: "User not found." });
    }

    // Check if email is already taken by another user
    const existingUser = await User.findOne({ email, _id: { $ne: req.params.id } });
    if (existingUser) {
      return res.status(400).json({ msg: "Email already in use." });
    }

    user.name = name;
    user.email = email;
    await user.save();

    res.json({ msg: "Profile updated successfully.", user: { _id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete user (admin only)
router.delete("/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ msg: "Not authorized." });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ msg: "User not found." });
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({ msg: "Cannot delete your own account." });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ msg: "User deleted successfully." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update user role (admin only)
router.put("/:id/role", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ msg: "Not authorized." });
    }

    const { role } = req.body;
    if (!["admin", "user"].includes(role)) {
      return res.status(400).json({ msg: "Invalid role." });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ msg: "User not found." });
    }

    // Prevent admin from changing their own role
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({ msg: "Cannot change your own role." });
    }

    user.role = role;
    await user.save();

    res.json({ msg: "User role updated successfully.", user: { name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;