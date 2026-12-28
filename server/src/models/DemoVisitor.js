const mongoose = require("mongoose");

const demoVisitorSchema = new mongoose.Schema(
  {
    _id: String,
    logins: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("DemoVisitor", demoVisitorSchema);
