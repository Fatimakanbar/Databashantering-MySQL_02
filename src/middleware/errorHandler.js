const { ApiError } = require("../utils/ApiError");

// Unknown address
function notFoundHandler(req, res, next) {
  next(new ApiError(404, "NOT_FOUND", "Route not found"));
}

function errorHandler(err, req, res, next) {
  let status = 500;
  let code = "INTERNAL_ERROR";
  let message = "Internal server error";

  if (err instanceof ApiError) {
    status = err.status;
    code = err.code;
    message = err.message;
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    code = "INVALID_JSON";
    message = "The JSON body is not valid";
  } else if (err.type === "entity.too.large") {
    status = 413;
    code = "BODY_TOO_LARGE";
    message = "The request body is too large (max 16 KB)";
  } else {
    // Unexpected error (e.g. the database is down)
    console.error("Unexpected error:", err);
  }

  res.status(status).json({ error: { code: code, message: message } });
}

module.exports = { notFoundHandler, errorHandler };
