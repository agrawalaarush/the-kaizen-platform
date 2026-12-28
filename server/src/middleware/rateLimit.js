const RateLimit = require("../models/RateLimit");
const httpError = require("../utils/httpError");

const WINDOW_MS = 15 * 60 * 1000;

// Counts live in MongoDB because serverless instances don't share memory.
const rateLimit = (name, max) => async (req, res, next) => {
  const window = Math.floor(Date.now() / WINDOW_MS);

  const { count } = await RateLimit.findOneAndUpdate(
    { _id: `${name}:${req.ip}:${window}` },
    {
      $inc: { count: 1 },
      $setOnInsert: { expiresAt: new Date((window + 1) * WINDOW_MS) },
    },
    { upsert: true, returnDocument: "after" }
  );

  if (count > max) {
    throw httpError(429, "Too many attempts. Try again in 15 minutes.");
  }

  next();
};

module.exports = rateLimit;
