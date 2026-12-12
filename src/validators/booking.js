// * validering för bokningar.

const { ApiError } = require("../utils/ApiError");

const BOOKING_FIELDS = ["customerId", "startDate", "endDate", "items"];
const BOOKING_STATUSES = ["pending", "confirmed", "cancelled", "completed"];

function validationError(message) {
  return new ApiError(400, "VALIDATION_ERROR", message);
}

function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0 && value <= 4294967295;
}

// Kontrollerar att texten är ett riktigt datum i formatet ÅÅÅÅ-MM-DD.
// "2026-02-31" finns inte i kalendern och blir därför false.
function isRealDate(text) {
  if (typeof text !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return false;
  }
  const date = new Date(text + "T00:00:00Z");
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text
  );
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validateBookingBody(body) {
  if (!isPlainObject(body)) {
    throw validationError("The request body must be a JSON object");
  }

  const unknownFields = Object.keys(body).filter(
    (field) => !BOOKING_FIELDS.includes(field),
  );
  if (unknownFields.length > 0) {
    throw validationError(`Unknown field(s): ${unknownFields.join(", ")}`);
  }

  if (!isPositiveInteger(body.customerId)) {
    throw validationError("customerId must be a positive integer");
  }
  if (!isRealDate(body.startDate)) {
    throw validationError("startDate must be a real date like 2026-12-20");
  }
  if (!isRealDate(body.endDate)) {
    throw validationError("endDate must be a real date like 2026-12-21");
  }
  if (body.startDate > body.endDate) {
    throw validationError("startDate must not be after endDate");
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    throw validationError("items must be a list with at least one item");
  }

  const items = [];
  for (const item of body.items) {
    if (!isPlainObject(item)) {
      throw validationError(
        "Every item must be an object with equipmentId and quantity",
      );
    }
    if (!isPositiveInteger(item.equipmentId)) {
      throw validationError("equipmentId must be a positive integer");
    }
    if (
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 100
    ) {
      throw validationError("quantity must be an integer from 1 to 100");
    }
    items.push({ equipmentId: item.equipmentId, quantity: item.quantity });
  }

  return {
    customerId: body.customerId,
    startDate: body.startDate,
    endDate: body.endDate,
    items: items,
  };
}

function validateStatusBody(body) {
  if (!isPlainObject(body)) {
    throw validationError("The request body must be a JSON object");
  }
  const unknownFields = Object.keys(body).filter((field) => field !== "status");
  if (unknownFields.length > 0) {
    throw validationError(`Unknown field(s): ${unknownFields.join(", ")}`);
  }
  if (!BOOKING_STATUSES.includes(body.status)) {
    throw validationError(
      `status must be one of: ${BOOKING_STATUSES.join(", ")}`,
    );
  }
  return { status: body.status };
}

module.exports = { validateBookingBody, validateStatusBody };
