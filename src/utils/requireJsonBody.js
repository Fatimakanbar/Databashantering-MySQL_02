//* kräver att klienten skickar JSON.
//? Används i POST, PUT och PATCH. Om klienten skickar t.ex. text/plain
// ? svarar vi 415 Unsupported Media Type.

const { ApiError } = require("./ApiError");

function requireJsonBody(req) {
  // req.is() tittar på headern Content-Type i anropet.
  if (!req.is("application/json")) {
    throw new ApiError(
      415,
      "UNSUPPORTED_MEDIA_TYPE",
      "Use Content-Type: application/json",
    );
  }
}

module.exports = { requireJsonBody };
