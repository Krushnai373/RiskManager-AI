const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const riskRoutes = require("./routes/riskRoutes");
const aiRoutes = require("./routes/aiRoutes");
const assistantRoutes = require("./routes/assistantRoutes");
const authRoutes = require("./routes/authRoutes");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/risks", riskRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/assistant", assistantRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "RiskLens AI API is running 🚀",
    version: "2.0.0",
  });
});

app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "Backend connection successful",
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Server Error:", err);
  res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    if (!process.env.MONGO_URI || process.env.MONGO_URI.includes("<db_password>")) {
      throw new Error("Set a valid MONGO_URI in server/.env");
    }

    await connectDB();

    app.listen(PORT, () => {
      console.log(`RiskLens AI server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

if (process.env.NODE_ENV !== "test") {
  startServer();
}

module.exports = app;