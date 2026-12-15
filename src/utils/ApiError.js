//? Small helpers that are used in many places.
//! Error class.

// "extends Error" means that ApiError inherits everything from JavaScript's normal Error.
class ApiError extends Error {
  constructor(status, code, message) {
    super(message);

    this.name = "ApiError";
    this.status = status; // *HTTP status code, e.g. 400, 404 or 409
    this.code = code; //* Short error code that the client can read, e.g. "INVALID_ID"
  }
}

module.exports = { ApiError };
