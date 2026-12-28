const ideaService = require("../services/ideaService");
const httpError = require("../utils/httpError");

const createIdea = async (req, res) => {
  const { title, description, category, department } = req.body;

  if (!title || !description || !category || !department) {
    throw httpError(400, "All fields are required");
  }

  const idea = await ideaService.createIdea({
    title,
    description,
    category,
    department,
    submittedBy: req.user._id,
    isDemo: req.user.isDemo,
  });

  res.status(201).json({
    success: true,
    message: "Idea submitted successfully",
    idea,
  });
};

const sendIdeas = (res, ideas) =>
  res.status(200).json({ success: true, count: ideas.length, ideas });

const getMyIdeas = async (req, res) => {
  sendIdeas(res, await ideaService.getMyIdeas(req.user._id));
};

const getPublicIdeas = async (req, res) => {
  sendIdeas(res, await ideaService.getPublicIdeas(req.user));
};

const getPendingIdeas = async (req, res) => {
  sendIdeas(res, await ideaService.getPendingIdeas(req.user));
};

const getReviewedIdeas = async (req, res) => {
  sendIdeas(res, await ideaService.getReviewedIdeas(req.user._id));
};

const getIdeaById = async (req, res) => {
  const idea = await ideaService.getIdeaById(req.params.id, req.user);

  if (!idea) {
    throw httpError(404, "Idea not found");
  }

  res.status(200).json({ success: true, idea });
};

const reviewIdea = (status) => async (req, res) => {
  const idea = await ideaService.updateIdeaStatus(
    req.params.id,
    status,
    req.user,
    req.body.reviewComment
  );

  res.status(200).json({
    success: true,
    message: `Idea ${status.toLowerCase()} successfully`,
    idea,
  });
};

const advanceIdea = async (req, res) => {
  const idea = await ideaService.advanceIdea(
    req.params.id,
    req.body.status,
    req.user
  );

  res.status(200).json({
    success: true,
    message: `Idea marked as ${idea.status}`,
    idea,
  });
};

const deleteIdea = async (req, res) => {
  await ideaService.deleteIdea(req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: "Idea deleted successfully",
  });
};

module.exports = {
  createIdea,
  getMyIdeas,
  getPublicIdeas,
  getIdeaById,
  getPendingIdeas,
  approveIdea: reviewIdea("Approved"),
  rejectIdea: reviewIdea("Rejected"),
  advanceIdea,
  getReviewedIdeas,
  deleteIdea,
};
