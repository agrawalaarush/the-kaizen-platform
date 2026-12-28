const Comment = require("../models/Comment");
const Idea = require("../models/idea");
const httpError = require("../utils/httpError");
const workspace = require("../utils/workspace");

const addComment = async (
  ideaId,
  user,
  text
) => {
  const idea = await Idea.exists({ _id: ideaId, ...workspace(user) });

  if (!idea) {
    throw httpError(404, "Idea not found");
  }

  const comment = await Comment.create({
    idea: ideaId,
    user: user._id,
    text,
  });

  return comment;
};

const getCommentsByIdea = async (
  ideaId,
  user
) => {
  const idea = await Idea.exists({ _id: ideaId, ...workspace(user) });

  if (!idea) {
    throw httpError(404, "Idea not found");
  }

  return Comment.find({
    idea: ideaId,
  })
    .populate("user", "name role")
    .sort({ createdAt: -1 });
};

module.exports = {
  addComment,
  getCommentsByIdea,
};