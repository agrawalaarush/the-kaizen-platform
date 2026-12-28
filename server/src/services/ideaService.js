const Idea = require("../models/idea");
const Volunteer = require("../models/Volunteer");
const Comment = require("../models/Comment");
const httpError = require("../utils/httpError");
const workspace = require("../utils/workspace");

const createIdea = async (ideaData) => {
  return await Idea.create(ideaData);
};

const getMyIdeas = async (userId) => {
  return await Idea.find({
    submittedBy: userId,
  }).sort({
    createdAt: -1,
  });
};

const getPublicIdeas = async (user) => {
  return await Idea.find({
    ...workspace(user),
    status: {
      $in: [
        "Approved",
        "In Progress",
        "Implemented",
      ],
    },
  })
    .populate(
      "submittedBy",
      "name department"
    )
    .sort({
      createdAt: -1,
    });
};

const getIdeaById = async (ideaId, user) => {
  return await Idea.findOne({ _id: ideaId, ...workspace(user) })
    .populate(
      "submittedBy",
      "_id name department"
    )
    .populate(
      "reviewedBy",
      "name"
    );
};

const getPendingIdeas = async (user) => {
  return await Idea.find({
    ...workspace(user),
    status: "Pending Review",
  })
    .populate(
      "submittedBy",
      "_id name department"
    )
    .sort({
      createdAt: -1,
    });
};

const getReviewedIdeas = async (reviewerId) => {
  return await Idea.find({
    reviewedBy: reviewerId,
  })
    .populate(
      "submittedBy",
      "name department"
    )
    .sort({
      reviewedAt: -1,
    });
};

const updateIdeaStatus = async (
  ideaId,
  status,
  reviewer,
  reviewComment
) => {
  if (typeof reviewComment !== "string" || !reviewComment.trim()) {
    throw httpError(400, "Review comment is required");
  }

  // Matching on the current status stops two reviewers deciding the same idea.
  const idea = await Idea.findOneAndUpdate(
    { _id: ideaId, status: "Pending Review", ...workspace(reviewer) },
    {
      status,
      reviewedBy: reviewer._id,
      reviewedAt: new Date(),
      reviewComment: reviewComment.trim(),
    },
    { returnDocument: "after", runValidators: true }
  )
    .populate(
      "submittedBy",
      "name department"
    )
    .populate(
      "reviewedBy",
      "name"
    );

  if (!idea) {
    const exists = await Idea.exists({ _id: ideaId, ...workspace(reviewer) });

    throw exists
      ? httpError(409, "This idea has already been reviewed")
      : httpError(404, "Idea not found");
  }

  return idea;
};

// The status an idea must have before it can move to each next one.
const PREVIOUS_STATUS = {
  "In Progress": "Approved",
  Implemented: "In Progress",
};

const advanceIdea = async (ideaId, status, user) => {
  if (!Object.hasOwn(PREVIOUS_STATUS, status)) {
    throw httpError(400, "Status must be In Progress or Implemented");
  }

  const previous = PREVIOUS_STATUS[status];
  const idea = await Idea.findOneAndUpdate(
    { _id: ideaId, status: previous, ...workspace(user) },
    { status },
    { returnDocument: "after", runValidators: true }
  );

  if (!idea) {
    const exists = await Idea.exists({ _id: ideaId, ...workspace(user) });

    throw exists
      ? httpError(409, `Only ideas marked ${previous} can move to ${status}`)
      : httpError(404, "Idea not found");
  }

  return idea;
};

const deleteIdea = async (ideaId, user) => {
  const idea = await Idea.findOne({ _id: ideaId, ...workspace(user) });

  if (!idea) {
    throw httpError(404, "Idea not found");
  }

  // Only Admin, Reviewer, or the owner can delete
  if (
    user.role !== "Admin" &&
    user.role !== "Reviewer" &&
    idea.submittedBy.toString() !== user._id.toString()
  ) {
    throw httpError(
      403,
      "You are not authorized to delete this idea"
    );
  }

  // Delete all comments related to the idea
  await Comment.deleteMany({
    idea: ideaId,
  });

  // Delete all volunteer records related to the idea
  await Volunteer.deleteMany({
    idea: ideaId,
  });

  // Delete the idea
  await Idea.findByIdAndDelete(ideaId);
};

module.exports = {
  createIdea,
  getMyIdeas,
  getPublicIdeas,
  getIdeaById,
  getPendingIdeas,
  updateIdeaStatus,
  advanceIdea,
  getReviewedIdeas,
  deleteIdea,
};