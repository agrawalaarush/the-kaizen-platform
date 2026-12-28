const httpError = require("../utils/httpError");

// Demo accounts are shared by every visitor, so they can't delete or manage things.
const blockDemo = (req, res, next) => {
  if (req.user.isDemo) {
    throw httpError(403, "This action is turned off in the demo");
  }

  next();
};

module.exports = { blockDemo };
