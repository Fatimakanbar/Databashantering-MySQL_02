//* Checks data from the client BEFORE we save anything.
//* Validation for equipment.

const { ApiError } = require("../utils/ApiError");

// ?The only fields the client may send. "id" is decided by the server.
const EDITABLE_FIELDS = ["name", "category", "depot", "dailyRate", "status"];
const STATUSES = ["available", "unavailable"];
const SORT_OPTIONS = ["name", "-name", "dailyRate", "-dailyRate"];

// ?Small helper so that we do not write the same line many times.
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
  // ? The body must be a JSON object (not null, not an array, not missing).
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw validationError("The request body must be a JSON object");
  }

  const fields = Object.keys(body);

  // ? Stop unknown fields, e.g. "id" or "secretField".
  const unknownFields = fields.filter(
    (field) => !EDITABLE_FIELDS.includes(field),
  );
  if (unknownFields.length > 0) {
    throw validationError(`Unknown field(s): ${unknownFields.join(", ")}`);
  }

  // ? PATCH: at least one field must be sent.
  if (partial && fields.length === 0) {
    throw validationError("PATCH needs at least one field");
  }

  // ? POST/PUT: all five fields must be sent.
  if (!partial) {
    const missingFields = EDITABLE_FIELDS.filter(
      (field) => !fields.includes(field),
    );
    if (missingFields.length > 0) {
      throw validationError(`Missing field(s): ${missingFields.join(", ")}`);
    }
  }

  // ? Check every field that was sent and save the approved value in result.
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
    //? Must be a number, greater than 0, at most 100000 and at most two decimals.
    // *toFixed(2) rounds to two decimals – if the number changes, it had more decimals.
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

  //? sort is compared with a whitelist. The client's text never goes directly into SQL.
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
