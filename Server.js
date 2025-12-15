const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

/* ===================== APP INIT ===================== */
const app = express();

/* ===================== MIDDLEWARE ===================== */
app.use(express.json());
app.use(cors());

/* ===================== DATABASE CONNECTION ===================== */

// MongoDB Atlas – Ngo database
const dburl =
  "mongodb+srv://ngo:ngo123@cluster0.falisie.mongodb.net/Ngo?retryWrites=true&w=majority";

mongoose
  .connect(dburl)
  .then(() => {
    console.log("✅ Connected to MongoDB Atlas (Ngo DB)");
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
  });

/* ===================== ROUTES ===================== */
const reportRoutes = require("./routes/reportRoutes");

// API routes
app.use("/", reportRoutes);

/* ===================== STATIC FILES ===================== */
// Needed for CSV uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* ===================== HEALTH CHECK ===================== */
app.get("/", (req, res) => {
  res.send("🚀 NGO Reporting Backend is running");
});

/* ===================== GLOBAL ERROR HANDLER ===================== */
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: "Internal Server Error",
    error: err.message,
  });
});

/* ===================== SERVER ===================== */
const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`✅ NGO Backend Server running on port ${port}`);
});
