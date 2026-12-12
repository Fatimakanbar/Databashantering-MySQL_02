// * gör om ett ID från URL:en till ett säkert heltal.
// ? req.params.id är alltid en TEXT, t.ex. "7" eller "abc".
//? Vi stoppar felaktiga ID:n här, INNAN vi frågar databasen.

const { ApiError } = require("./ApiError");

// Största värdet för mysql
const MAX_ID = 4294967295;

function parseId(raw) {
  const text = String(raw); // Se till att vi har en sträng
  const id = Number(text);

  const isPositiveInteger = /^[1-9]\d*$/.test(text);

  if (!isPositiveInteger || id > MAX_ID) {
    throw new ApiError(400, "INVALID_ID", "ID must be a positive integer");
  }

  return id;
}

module.exports = { parseId };
