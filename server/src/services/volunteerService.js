const Volunteer = require("../models/Volunteer");
const Idea = require("../models/idea");
const httpError = require("../utils/httpError");
const workspace = require("../utils/workspace");

const volunteerForIdea = async (
  ideaId,
  user
) => {
  if (user.role === "Admin") {
    throw httpError(403, "Administrators cannot volunteer for ideas");
  }

  const idea = await Idea.findOne({ _id: ideaId, ...workspace(user) });

  if (!idea) {
    throw httpError(404, "Idea not found");
  }

  if (idea.status !== "Approved") {
    throw httpError(409, "You can only volunteer for approved ideas");
  }

  const existingVolunteer = await Volunteer.findOne({
    user: user._id,
    idea: ideaId,
  });

  if (existingVolunteer) {
    throw httpError(409, "You have already volunteered for this idea");
  }

  const volunteer = await Volunteer.create({
    user: user._id,
    idea: ideaId,
  });

  return volunteer;
};

const getIdeaVolunteers = async (ideaId, user) => {
  if (!(await Idea.exists({ _id: ideaId, ...workspace(user) }))) {
    throw httpError(404, "Idea not found");
  }

  return Volunteer.find({ idea: ideaId })
    .populate("user", "name");
};

const getMyVolunteering = async (userId) => {
  const volunteers = await Volunteer.find({
    user: userId,
  })
    .populate("idea")
    .populate("user", "name email department");

  // Remove orphan volunteer records whose idea no longer exists
  return volunteers.filter(
    (volunteer) => volunteer.idea !== null
  );
};

const updateVolunteerProgress = async (
  volunteerId,
  progress,
  userId
) => {
  const volunteer = await Volunteer.findById(volunteerId);

  if (!volunteer) {
    throw httpError(404, "Volunteer record not found");
  }

  if (volunteer.user.toString() !== userId.toString()) {
    throw httpError(
      403,
      "You can only update your own volunteering records"
    );
  }

  volunteer.progress = progress;

  if (progress === 100) {
    volunteer.status = "Completed";
  }

  await volunteer.save();

  return volunteer;
};

module.exports = {
  volunteerForIdea,
  getMyVolunteering,
  updateVolunteerProgress,
  getIdeaVolunteers,
};