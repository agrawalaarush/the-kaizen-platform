const mongoose = require("mongoose");

const demoStateSchema = new mongoose.Schema({
  _id: String,
  resetAt: Date,
});

module.exports = mongoose.model("DemoState", demoStateSchema);
