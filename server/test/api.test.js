// Needs a throwaway MongoDB: TEST_MONGODB_URI=mongodb://127.0.0.1:27017/kaizen_test npm test
const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

process.env.MONGODB_URI = process.env.TEST_MONGODB_URI;
process.env.JWT_SECRET = "test-secret";

const app = require("../src/app");
const connectDB = require("../src/config/db");
const DemoState = require("../src/models/DemoState");
const Idea = require("../src/models/idea");
const User = require("../src/models/User");

let server;
let base;

const call = async (method, path, { token, body, ip = "10.0.0.1" } = {}) => {
  const response = await fetch(base + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      "X-Forwarded-For": ip,
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });

  return { status: response.status, ...(await response.json()) };
};

const demo = async (role) =>
  (await call("POST", "/auth/demo", { body: { role } })).token;

const register = (email, ip) =>
  call("POST", "/auth/register", { ip, body: { email, password: "long-enough" } });

test.before(async () => {
  assert.ok(process.env.TEST_MONGODB_URI, "Set TEST_MONGODB_URI");
  await connectDB();
  assert.match(mongoose.connection.name, /test/, "Refusing to wipe a non-test database");
  await mongoose.connection.dropDatabase();
  await User.init();
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
});

test.after(async () => {
  server?.close();
  await mongoose.disconnect();
});

test("sign-up validates input and login works", async () => {
  assert.equal((await register("not-an-email")).status, 400);
  assert.equal((await register("jo.bell@site.test")).status, 201);
  assert.equal((await register("Jo.Bell@site.test")).status, 409);

  const login = (body) => call("POST", "/auth/login", { body });
  assert.equal((await login({ email: "jo.bell@site.test", password: "wrong" })).status, 401);
  assert.equal((await login({ email: { $ne: null }, password: "x" })).status, 400);

  const ok = await login({ email: "jo.bell@site.test", password: "long-enough" });
  assert.equal(ok.status, 200);
  assert.ok(ok.user._id);
  assert.equal(ok.user.passwordHash, undefined);
});

test("ALLOWED_EMAIL_DOMAIN limits sign-up", async () => {
  process.env.ALLOWED_EMAIL_DOMAIN = "corp.test";
  assert.equal((await register("a@other.test")).status, 400);
  assert.equal((await register("a@corp.test")).status, 201);
  delete process.env.ALLOWED_EMAIL_DOMAIN;
});

test("an idea can be reviewed only once, and only by a reviewer", async () => {
  const employee = await demo("Employee");
  const reviewer = await demo("Reviewer");

  const { idea } = await call("POST", "/ideas", {
    token: employee,
    body: { title: "T", description: "D", category: "Quality", department: "HR" },
  });
  const review = (action, token, reviewComment) =>
    call("PATCH", `/ideas/${idea._id}/${action}`, { token, body: { reviewComment } });

  assert.equal((await review("approve", employee, "ok")).status, 403);
  assert.equal((await review("approve", reviewer, " ")).status, 400);
  assert.equal((await review("approve", reviewer, "ok")).idea.status, "Approved");
  assert.equal((await review("reject", reviewer, "no")).status, 409);
});

test("an approved idea moves to In Progress, then Implemented", async () => {
  const employee = await demo("Employee");
  const reviewer = await demo("Reviewer");
  const { idea } = await call("POST", "/ideas", {
    token: employee,
    body: { title: "P", description: "D", category: "Quality", department: "HR" },
  });
  const move = (status, token = reviewer) =>
    call("PATCH", `/ideas/${idea._id}/status`, { token, body: { status } });
  const approvedCount = async () =>
    (await call("GET", "/dashboard/reviewer", { token: reviewer })).dashboard.stats.approved;

  assert.equal((await move("In Progress")).status, 409);
  await call("PATCH", `/ideas/${idea._id}/approve`, {
    token: reviewer,
    body: { reviewComment: "ok" },
  });
  const approved = await approvedCount();

  assert.equal((await move("In Progress", employee)).status, 403);
  assert.equal((await move("Implemented")).status, 409);
  assert.equal((await move("Rejected")).status, 400);
  assert.equal((await move("constructor")).status, 400);
  assert.equal((await move("In Progress")).idea.status, "In Progress");
  assert.equal((await move("Implemented")).idea.status, "Implemented");
  assert.equal((await move("Implemented")).status, 409);
  assert.equal(await approvedCount(), approved);
});

test("demo logins are counted per person", async () => {
  const stats = () => call("GET", "/auth/demo/stats");
  const login = (ip) => call("POST", "/auth/demo", { ip, body: { role: "Employee" } });
  const before = await stats();

  await login("10.5.0.1");
  await login("10.5.0.1");
  await login("10.5.0.2");

  const after = await stats();
  assert.equal(after.people - before.people, 2);
  assert.equal(after.logins - before.logins, 3);
  assert.equal(await mongoose.connection.collection("demovisitors").countDocuments({ _id: /10\.5/ }), 0);
});

test("demo accounts cannot delete or manage", async () => {
  const admin = await demo("Admin");
  const { users } = await call("GET", "/users", { token: admin });
  const { ideas } = await call("GET", "/ideas", { token: admin });

  const blocked = [
    ["DELETE", `/ideas/${ideas[0]._id}`],
    ["PATCH", `/users/${users[0]._id}/role`, { role: "Admin" }],
    ["PATCH", `/users/${users[0]._id}/department`, { department: "HR" }],
    ["PATCH", `/users/${users[0]._id}/status`, { isActive: false }],
    ["POST", "/categories", { name: "X" }],
    ["POST", "/departments", { name: "X" }],
  ];

  for (const [method, path, body] of blocked) {
    assert.equal((await call(method, path, { token: admin, body })).status, 403, path);
  }

  assert.equal(
    (await call("POST", "/auth/login", {
      body: { email: "admin@demo.example", password: "demo-login-only" },
    })).status,
    401
  );
});

test("demo and real data stay apart", async () => {
  const { token, user } = await register("real.person@site.test", "10.0.0.2");
  const real = await Idea.collection.insertOne({
    title: "Real", description: "D", category: "Quality", department: "HR",
    status: "Pending Review", submittedBy: new mongoose.Types.ObjectId(user._id),
  });
  const path = `/ideas/${real.insertedId}`;
  const admin = await demo("Admin");

  const { users } = await call("GET", "/users", { token: admin });
  assert.ok(users.length && users.every((u) => u.isDemo));

  const { ideas } = await call("GET", "/ideas/pending", { token: admin });
  assert.ok(ideas.length && ideas.every((i) => i.title !== "Real"));

  for (const [method, suffix, body] of [
    ["GET", ""],
    ["GET", "/comments"],
    ["GET", "/volunteers"],
    ["POST", "/comments", { text: "hi" }],
    ["PATCH", "/approve", { reviewComment: "ok" }],
    ["PATCH", "/status", { status: "In Progress" }],
  ]) {
    assert.equal((await call(method, path + suffix, { token: admin, body })).status, 404, suffix);
  }

  const { stats } = await call("GET", "/admin/analytics", { token: admin });
  assert.equal(stats.totalIdeas, await Idea.countDocuments({ isDemo: true }));

  assert.equal((await call("GET", path, { token })).status, 200);
  assert.equal((await call("GET", "/ideas", { token })).count, 0);
});

test("the demo resets after an hour and leaves real data alone", async () => {
  const token = await demo("Employee");
  const before = await Idea.countDocuments({ isDemo: true });
  await call("POST", "/ideas", {
    token,
    body: { title: "Junk", description: "D", category: "Quality", department: "HR" },
  });

  await demo("Employee");
  assert.equal(await Idea.countDocuments({ isDemo: true }), before + 1);

  await DemoState.updateOne({ _id: "demo" }, { resetAt: new Date(0) });
  await Promise.all([demo("Employee"), demo("Reviewer"), demo("Admin")]);
  assert.equal(await Idea.countDocuments({ isDemo: true }), 11);
  assert.equal(await Idea.countDocuments({ title: "Real" }), 1);
});

test("role checks and error codes", async () => {
  const token = await demo("Employee");
  assert.equal((await call("GET", "/dashboard/stats", { token })).status, 403);
  assert.equal((await call("GET", "/dashboard/reviewer", { token })).status, 403);
  assert.equal((await call("GET", "/ideas/nonsense", { token })).status, 400);
  assert.equal((await call("GET", "/nope")).status, 404);
  assert.equal((await call("GET", "/auth/me")).status, 401);
});

test("login attempts are limited per IP", async () => {
  const attempt = (ip) =>
    call("POST", "/auth/login", { ip, body: { email: "x@y.test", password: "x" } });

  for (let i = 0; i < 20; i++) assert.equal((await attempt("10.9.9.9")).status, 401);
  assert.equal((await attempt("10.9.9.9")).status, 429);
  assert.equal((await attempt("10.9.9.8")).status, 401);
});
