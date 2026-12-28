const bcrypt = require("bcryptjs");

const User = require("../models/User");
const {
  ensureDemoData,
  getDemoStats,
  recordDemoLogin,
} = require("../services/demoService");
const extractNameFromEmail = require("../utils/extractNameFromEmail");
const generateToken = require("../utils/generateToken");
const httpError = require("../utils/httpError");

const readCredentials = ({ email, password }) => {
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    throw httpError(400, "Email and password are required");
  }

  return { email: email.trim().toLowerCase(), password };
};

const sendSession = (res, status, message, user) =>
  res.status(status).json({
    success: true,
    message,
    token: generateToken(user._id),
    user: {
      _id: user._id,
      employeeId: user.employeeId,
      name: user.name,
      email: user.email,
      role: user.role,
      isDemo: user.isDemo,
    },
  });

const register = async (req, res) => {
  const { email, password } = readCredentials(req.body);

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw httpError(400, "Enter a valid email address");
  }

  // Set ALLOWED_EMAIL_DOMAIN to limit sign-up to one company.
  const domain = process.env.ALLOWED_EMAIL_DOMAIN;

  if (domain && !email.endsWith(`@${domain.toLowerCase()}`)) {
    throw httpError(400, `Only @${domain} email addresses are allowed`);
  }

  if (password.length < 8) {
    throw httpError(400, "Password must be at least 8 characters");
  }

  if (await User.exists({ email })) {
    throw httpError(409, "User already exists");
  }

  const user = await User.create({
    employeeId: `EMP${Date.now()}`,
    name: extractNameFromEmail(email),
    email,
    passwordHash: await bcrypt.hash(password, 10),
  });

  sendSession(res, 201, "User registered successfully", user);
};

const login = async (req, res) => {
  const { email, password } = readCredentials(req.body);
  const user = await User.findOne({ email });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw httpError(401, "Invalid credentials");
  }

  if (!user.isActive) {
    return res.status(403).json({
      success: false,
      inactive: true,
      message:
        "Your account has been marked as inactive. Please contact the administrator.",
      adminEmail: process.env.ADMIN_EMAIL,
    });
  }

  sendSession(res, 200, "Login successful", user);
};

const demoLogin = async (req, res) => {
  const { role } = req.body;

  if (!["Employee", "Reviewer", "Admin"].includes(role)) {
    throw httpError(400, "Invalid role");
  }

  await ensureDemoData();

  const user = await User.findOne({
    email: `${role.toLowerCase()}@demo.example`,
    isDemo: true,
  });

  if (!user) {
    throw httpError(503, "The demo is starting up. Try again in a few seconds.");
  }

  await recordDemoLogin(req.ip, req.get("user-agent"));

  sendSession(res, 200, "Demo ready", user);
};

const demoStats = async (req, res) => {
  res.status(200).json({ success: true, ...(await getDemoStats()) });
};

const getMe = async (req, res) => {
  res.status(200).json({ success: true, user: req.user });
};

module.exports = {
  register,
  login,
  demoLogin,
  demoStats,
  getMe,
};
