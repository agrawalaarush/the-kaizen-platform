const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message;

  if (err.name === "ValidationError") {
    status = 400;
  } else if (err.name === "CastError") {
    status = 400;
    message = `Invalid ${err.path}`;
  } else if (err.code === 11000) {
    status = 409;
    message = "That already exists";
  }

  if (status >= 500) {
    console.error(err);
    message = err.status ? message : "Something went wrong on our side";
  }

  res.status(status).json({ success: false, message });
};

module.exports = errorHandler;
