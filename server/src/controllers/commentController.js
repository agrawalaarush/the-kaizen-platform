const commentService = require("../services/commentService");

const addComment = async (req, res) => {
  const comment = await commentService.addComment(
    req.params.id,
    req.user,
    req.body.text
  );

  res.status(201).json({ success: true, comment });
};

const getCommentsByIdea = async (req, res) => {
  const comments = await commentService.getCommentsByIdea(
    req.params.id,
    req.user
  );

  res.status(200).json({ success: true, comments });
};

module.exports = {
  addComment,
  getCommentsByIdea,
};
