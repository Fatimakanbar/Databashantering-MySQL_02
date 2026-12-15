//* Requires the client to send JSON.
//? Used in POST, PUT and PATCH. If the client sends e.g. text/plain
// ? we respond with 415 Unsupported Media Type.

const { ApiError } = require("./ApiError");

function requireJsonBody(req) {
  // req.is() looks at the Content-Type header of the request.
  if (!req.is("application/json")) {
    throw new ApiError(
      415,
      "UNSUPPORTED_MEDIA_TYPE",
      "Use Content-Type: application/json",
    );
  }
}

module.exports = { requireJsonBody };
