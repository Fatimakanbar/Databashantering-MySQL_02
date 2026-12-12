//? små hjälpfunktioner som används på många ställen.
//!felklass.

// "extends Error" betyder att ApiError ärver allt från JavaScripts vanliga Error.
class ApiError extends Error {
  constructor(status, code, message) {
    super(message);

    this.name = "ApiError";
    this.status = status; // *HTTP-statuskod, t.ex. 400, 404 eller 409
    this.code = code; //* Kort felkod som klienten kan läsa, t.ex. "INVALID_ID"
  }
}

module.exports = { ApiError };
