//* Validation for MongoDB reports.

const { ApiError } = require("../utils/ApiError");

const REPORT_FIELDS = ["equipmentId", "notes", "checklist", "damageFlag"];

// !Creates an ApiError with status 400 and the code VALIDATION_ERROR for invalid input.
function validationError(message) {
  return new ApiError(400, "VALIDATION_ERROR", message);
}

function validateReportBody(body) {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw validationError("The request body must be a JSON object");
  }

  const unknownFields = Object.keys(body).filter(
    (field) => !REPORT_FIELDS.includes(field),
  );
  if (unknownFields.length > 0) {
    throw validationError(`Unknown field(s): ${unknownFields.join(", ")}`);
  }

  //* equipmentId: positive integer (ID of the equipment in MySQL)
  if (
    !Number.isInteger(body.equipmentId) ||
    body.equipmentId <= 0 ||
    body.equipmentId > 4294967295
  ) {
    throw validationError("equipmentId must be a positive integer");
  }

  //* notes: text with 1–1000 characters
  if (
    typeof body.notes !== "string" ||
    body.notes.trim() === "" ||
    body.notes.length > 1000
  ) {
    throw validationError("notes must be a text with 1-1000 characters");
  }

  // *checklist: a list where every item is a non-empty string
  if (!Array.isArray(body.checklist)) {
    throw validationError("checklist must be a list of texts");
  }
  for (const point of body.checklist) {
    if (typeof point !== "string" || point.trim() === "") {
      throw validationError("checklist must be a list of texts");
    }
  }

  // !damageFlag: must be true or false (not "yes")
  if (typeof body.damageFlag !== "boolean") {
    throw validationError("damageFlag must be true or false");
  }

  return {
    equipmentId: body.equipmentId,
    notes: body.notes.trim(),
    checklist: body.checklist.map((point) => point.trim()),
    damageFlag: body.damageFlag,
  };
}

module.exports = { validateReportBody };
