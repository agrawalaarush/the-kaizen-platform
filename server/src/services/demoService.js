const crypto = require("node:crypto");
const mongoose = require("mongoose");

const Category = require("../models/category");
const Comment = require("../models/Comment");
const DemoState = require("../models/DemoState");
const DemoVisitor = require("../models/DemoVisitor");
const Department = require("../models/department");
const Idea = require("../models/idea");
const User = require("../models/User");
const Volunteer = require("../models/Volunteer");

const RESET_AFTER_MS = 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const CATEGORIES = {
  Automation: "Replace repetitive manual work",
  "Customer Experience": "Make things easier for customers",
  "Cost Saving": "Spend less for the same result",
  Quality: "Fewer errors and less rework",
  Sustainability: "Use less energy, paper and travel",
};

const DEPARTMENTS = {
  Technology: "Software, infrastructure and support",
  Operations: "Day-to-day processing",
  HR: "People, hiring and onboarding",
  Finance: "Budgets, invoices and reporting",
  "Customer Service": "Customer calls and queries",
  "Risk & Compliance": "Controls, audits and policy",
  Marketing: "Campaigns and communications",
};

// Fixed ids keep open pages working after a reset.
const id = (n) =>
  new mongoose.Types.ObjectId(n.toString(16).padStart(24, "d"));

const USERS = [
  ["employee", "Asha Rao", "Operations", "Employee"],
  ["reviewer", "Daniel Hughes", "Risk & Compliance", "Reviewer"],
  ["admin", "Meera Nair", "Technology", "Admin"],
  ["tom.ellis", "Tom Ellis", "Finance", "Employee"],
  ["priya.shah", "Priya Shah", "Customer Service", "Employee"],
  ["lucy.grant", "Lucy Grant", "HR", "Employee"],
].map(([local, name, department, role], index) => ({
  _id: id(index + 1),
  employeeId: `DEMO${index + 1}`,
  name,
  email: `${local}@demo.example`,
  // Not a bcrypt hash, so password login can never succeed.
  passwordHash: "demo-login-only",
  department,
  role,
  isActive: true,
  isDemo: true,
}));

const [ASHA, DANIEL, , TOM, PRIYA, LUCY] = USERS.map((user) => user._id);

// [submitter, title, description, category, department, status, days ago, review comment]
const IDEAS = [
  [ASHA, "Scan incoming post on arrival", "Paper forms wait in trays for up to two days before anyone logs them. Scanning at the mailroom desk would put them in the queue the same morning.", "Automation", "Operations", "Implemented", 58, "Clear saving and low risk. Start with one branch."],
  [ASHA, "Single checklist for account changes", "Three teams keep their own version of the same checklist, and they disagree. One shared version would stop cases bouncing back.", "Quality", "Operations", "In Progress", 41, "Approved. Please involve all three teams."],
  [ASHA, "Text customers when documents arrive", "Around a third of calls are people asking whether we received their paperwork. An automatic text would answer that first.", "Customer Experience", "Customer Service", "Approved", 24, "Good evidence behind this one. Needs a volunteer."],
  [ASHA, "Print meeting packs in colour", "Colour charts are easier to read in monthly meetings.", "Quality", "Operations", "Rejected", 17, "Packs are moving to screens this quarter, so printing isn't worth the cost."],
  [ASHA, "Pre-fill repeat supplier forms", "We retype the same supplier details every month. Copying them from the last approved form would save about ten minutes each time.", "Automation", "Finance", "Pending Review", 3],
  [TOM, "Flag duplicate invoices before payment", "Match supplier, amount and date before the payment run. We found four duplicates by hand last month.", "Cost Saving", "Finance", "In Progress", 36, "Approved. Agree the matching rules with audit first."],
  [TOM, "Switch off meeting room screens at night", "Screens in twelve rooms stay on all weekend. A timer would fix it.", "Sustainability", "Technology", "Implemented", 49, "Simple and worth doing."],
  [PRIYA, "Shared answers for common questions", "New starters ask the same questions every week. A searchable page of approved answers would shorten calls.", "Customer Experience", "Customer Service", "Approved", 20, "Approved. Compliance will check the wording."],
  [PRIYA, "Call-back option at busy times", "Let customers keep their place in the queue and get a call back instead of waiting on hold.", "Customer Experience", "Customer Service", "Pending Review", 5],
  [LUCY, "Set up laptops before day one", "New joiners often wait two days for access. Sending the request when the offer is signed would fix most cases.", "Quality", "HR", "Pending Review", 2],
  [LUCY, "Replace paper leave forms", "Managers sign, scan and email every form. An online request would remove all three steps.", "Sustainability", "HR", "Approved", 12, "Approved. Check payroll can take the export."],
];

// [idea number, author, text]
const COMMENTS = [
  [2, TOM, "Finance has a fourth version of this checklist. Happy to share it."],
  [2, DANIEL, "Please keep the sign-off step when you merge them."],
  [3, PRIYA, "This would cut our Monday call volume noticeably."],
  [6, ASHA, "Could this also cover credit notes?"],
  [8, LUCY, "We'd use the same page for onboarding."],
];

// [idea number, volunteer, progress]
const VOLUNTEERS = [
  [1, TOM, 100],
  [2, PRIYA, 40],
  [6, ASHA, 65],
  [7, ASHA, 100],
];

const resetDemoData = async () => {
  const now = Date.now();
  const daysAgo = (days) => new Date(now - days * DAY_MS);

  const insertMissing = (Model, entries) =>
    Model.bulkWrite(
      Object.entries(entries).map(([name, description]) => ({
        updateOne: {
          filter: { name },
          update: { $setOnInsert: { name, description, isActive: true } },
          upsert: true,
        },
      }))
    );

  await Promise.all([
    insertMissing(Category, CATEGORIES),
    insertMissing(Department, DEPARTMENTS),
    User.bulkWrite(
      USERS.map(({ _id, ...fields }) => ({
        updateOne: { filter: { _id }, update: { $set: fields }, upsert: true },
      }))
    ),
  ]);

  const oldIdeas = await Idea.find({ isDemo: true }).distinct("_id");

  await Promise.all([
    Comment.deleteMany({ idea: { $in: oldIdeas } }),
    Volunteer.deleteMany({ idea: { $in: oldIdeas } }),
    Idea.deleteMany({ _id: { $in: oldIdeas } }),
  ]);

  await Promise.all([
    Idea.insertMany(
      IDEAS.map(
        (
          [submittedBy, title, description, category, department, status, days, reviewComment],
          index
        ) => ({
          _id: id(index + 1),
          title,
          description,
          category,
          department,
          status,
          submittedBy,
          submittedAt: daysAgo(days),
          createdAt: daysAgo(days),
          isDemo: true,
          ...(reviewComment && {
            reviewedBy: DANIEL,
            reviewedAt: daysAgo(days - 2),
            reviewComment,
          }),
        })
      )
    ),
    Comment.insertMany(
      COMMENTS.map(([idea, user, text]) => ({ idea: id(idea), user, text }))
    ),
    Volunteer.insertMany(
      VOLUNTEERS.map(([idea, user, progress]) => ({
        idea: id(idea),
        user,
        progress,
        status: progress === 100 ? "Completed" : "Working",
      }))
    ),
  ]);
};

// Runs on demo login. Only the request that claims the reset does the work.
const ensureDemoData = async () => {
  try {
    await DemoState.updateOne(
      { _id: "demo", resetAt: { $lt: new Date(Date.now() - RESET_AFTER_MS) } },
      { $set: { resetAt: new Date() } },
      { upsert: true }
    );
  } catch (error) {
    // A fresh claim already exists, so the upsert collides with it.
    if (error.code === 11000) return;
    throw error;
  }

  try {
    await resetDemoData();
  } catch (error) {
    await DemoState.deleteOne({ _id: "demo" });
    throw error;
  }
};

// People are told apart by a keyed hash of IP and browser, so no address is
// kept. shortcut: colleagues sharing both count as one, and a person who changes
// network counts twice; use a visitor cookie if exact numbers ever matter.
const recordDemoLogin = async (ip, userAgent = "") => {
  const visitor = crypto
    .createHmac("sha256", process.env.JWT_SECRET)
    .update(`${ip}|${userAgent}`)
    .digest("hex");

  try {
    await DemoVisitor.updateOne(
      { _id: visitor },
      { $inc: { logins: 1 } },
      { upsert: true }
    );
  } catch (error) {
    // Losing one count must not stop someone opening the demo.
    console.error("Demo login not counted:", error.message);
  }
};

const getDemoStats = async () => {
  const [stats] = await DemoVisitor.aggregate([
    { $group: { _id: null, people: { $sum: 1 }, logins: { $sum: "$logins" } } },
    { $project: { _id: 0 } },
  ]);

  return stats ?? { people: 0, logins: 0 };
};

module.exports = { ensureDemoData, recordDemoLogin, getDemoStats };
