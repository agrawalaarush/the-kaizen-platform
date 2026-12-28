const mongoose = require("mongoose");

let connection;

// Reused across requests, so a warm serverless instance connects only once.
const connectDB = () => {
  connection ??= mongoose
    .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
    .catch((error) => {
      connection = undefined;
      throw error;
    });

  return connection;
};

module.exports = connectDB;
