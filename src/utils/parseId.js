// * Converts an ID from the URL to a safe integer.
// ? req.params.id is always a STRING, e.g. "7" or "abc".
//? We stop invalid IDs here, BEFORE we query the database.

const { ApiError } = require("./ApiError");

// The largest value for INT UNSIGNED in MySQL
const MAX_ID = 4294967295;

function parseId(raw) {
  const text = String(raw); // Make sure we have a string
  const id = Number(text);

  //* Helper function no. 2
  const isPositiveInteger = /^[1-9]\d*$/.test(text);

  if (!isPositiveInteger || id > MAX_ID) {
    throw new ApiError(400, "INVALID_ID", "ID must be a positive integer");
  }

  return id;
}

module.exports = { parseId };
