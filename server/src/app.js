const express = require("express");

const volunteerRoutes = require("./routes/volunteerRoutes");
const authRoutes = require("./routes/authRoutes");
const ideaRoutes = require("./routes/ideaRoutes");
const userRoutes = require("./routes/userRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const commentRoutes = require("./routes/commentRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const departmentRoutes = require("./routes/departmentRoutes");
const adminRoutes = require("./routes/adminRoutes");

const connectDB = require("./config/db");
const httpError = require("./utils/httpError");
const errorHandler = require("./middleware/errorMiddleware");

const app = express();

app.disable("x-powered-by");
// Vercel puts the real client IP in X-Forwarded-For; rate limiting relies on it.
app.set("trust proxy", 1);

/* =========================
   Global Middleware
========================= */
app.use(express.json());

app.use("/api", async (req, res, next) => {
  req.body ??= {};

  try {
    await connectDB();
  } catch (error) {
    console.error("Database Connection Failed:", error.message);
    throw httpError(503, "The database is unavailable. Try again shortly.");
  }

  next();
});

/* =========================
   Routes
========================= */
app.use("/api/auth", authRoutes);

app.use("/api/users", userRoutes);

app.use("/api/ideas", ideaRoutes);

app.use("/api/ideas", commentRoutes);

app.use("/api/volunteers", volunteerRoutes);

app.use("/api/dashboard", dashboardRoutes);

app.use("/api/categories", categoryRoutes);

app.use("/api/departments", departmentRoutes);

app.use("/api/admin", adminRoutes);

/* =========================
   Health Check
========================= */
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Kaizen Platform API Running",
  });
});

app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: "Not found" });
});

/* =========================
   Error Handler
========================= */
app.use(errorHandler);

module.exports = app;