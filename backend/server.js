require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// App init
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Test route
app.get("/", (req, res) => {
  res.send("🚀 SupportFlow API Running");
});

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/tickets", require("./routes/ticket"));
app.use("/api/users", require("./routes/users"));
app.use("/api/dashboard", require("./routes/dashboard"));

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ DB Connected Successfully");
  })
  .catch((err) => {
    console.log("❌ DB Connection Error:", err.message);
  });

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});