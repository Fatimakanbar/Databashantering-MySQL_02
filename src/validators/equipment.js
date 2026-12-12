//* kontrollerar data från klienten INNAN vi sparar något.
//* validering för utrustning.

const { ApiError } = require("../utils/ApiError");

// ?De enda fält som klienten får skicka. "id" bestäms av servern.
const EDITABLE_FIELDS = ["name", "category", "depot", "dailyRate", "status"];
const STATUSES = ["available", "unavailable"];
const SORT_OPTIONS = ["name", "-name", "dailyRate", "-dailyRate"];

// ?Liten hjälpfunktion så att vi inte skriver samma rad många gånger.
function validationError(message) {
  return new ApiError(400, "VALIDATION_ERROR", message);
}

function checkText(value, fieldName, maxLength) {
  if (
    typeof value !== "string" ||
    value.trim().length < 2 ||
    value.trim().length > maxLength
  ) {
    throw validationError(
      `${fieldName} must be a text with 2-${maxLength} characters`,
    );
  }
  return value.trim();
}

function validateEquipmentBody(body, { partial }) {
  // ? Bodyn måste vara ett JSON-objekt (inte null, inte en array, inte saknas).
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw validationError("The request body must be a JSON object");
  }

  const fields = Object.keys(body);

  // ? Stoppa okända fält, t.ex. "id" eller "secretField".
  const unknownFields = fields.filter(
    (field) => !EDITABLE_FIELDS.includes(field),
  );
  if (unknownFields.length > 0) {
    throw validationError(`Unknown field(s): ${unknownFields.join(", ")}`);
  }

  // ? PATCH: minst ett fält måste skickas.
  if (partial && fields.length === 0) {
    throw validationError("PATCH needs at least one field");
  }

  // ? POST/PUT: alla fem fält måste skickas.
  if (!partial) {
    const missingFields = EDITABLE_FIELDS.filter(
      (field) => !fields.includes(field),
    );
    if (missingFields.length > 0) {
      throw validationError(`Missing field(s): ${missingFields.join(", ")}`);
    }
  }

  // ? Kontrollera varje fält som skickades och spara det godkända värdet i result.
  const result = {};

  if (body.name !== undefined) {
    result.name = checkText(body.name, "name", 100);
  }
  if (body.category !== undefined) {
    result.category = checkText(body.category, "category", 60);
  }
  if (body.depot !== undefined) {
    result.depot = checkText(body.depot, "depot", 80);
  }

  if (body.dailyRate !== undefined) {
    const rate = body.dailyRate;
    //? Måste vara ett tal, större än 0, högst 100000 och högst två decimaler.
    // *toFixed(2) avrundar till två decimaler – om talet ändras hade det fler decimaler.
    if (
      typeof rate !== "number" ||
      !Number.isFinite(rate) ||
      rate <= 0 ||
      rate > 100000 ||
      Number(rate.toFixed(2)) !== rate
    ) {
      throw validationError(
        "dailyRate must be a number above 0 (max 100000, max two decimals)",
      );
    }
    result.dailyRate = rate;
  }

  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) {
      throw validationError("status must be available or unavailable");
    }
    result.status = body.status;
  }

  return result;
}

function validateEquipmentQuery(query) {
  const filters = {};

  if (query.status !== undefined) {
    if (!STATUSES.includes(query.status)) {
      throw new ApiError(
        400,
        "INVALID_QUERY",
        "status must be available or unavailable",
      );
    }
    filters.status = query.status;
  }

  if (query.category !== undefined) {
    if (typeof query.category !== "string" || query.category.trim() === "") {
      throw new ApiError(400, "INVALID_QUERY", "category must be a text");
    }
    filters.category = query.category.trim();
  }

  if (query.depot !== undefined) {
    if (typeof query.depot !== "string" || query.depot.trim() === "") {
      throw new ApiError(400, "INVALID_QUERY", "depot must be a text");
    }
    filters.depot = query.depot.trim();
  }

  //? sort jämförs mot en vitlista. Klientens text hamnar aldrig direkt i SQL.
  if (query.sort !== undefined) {
    if (!SORT_OPTIONS.includes(query.sort)) {
      throw new ApiError(
        400,
        "INVALID_QUERY",
        `sort must be one of: ${SORT_OPTIONS.join(", ")}`,
      );
    }
    filters.sort = query.sort;
  }

  return filters;
}

module.exports = { validateEquipmentBody, validateEquipmentQuery };
