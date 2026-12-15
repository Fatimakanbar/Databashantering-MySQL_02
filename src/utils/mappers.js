//* mappers.js – translates between the database and the API's JSON.

function toApiEquipment(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category_name,
    depot: row.depot_name,
    dailyRate: Number(row.daily_price), // ?mysql2 returns DECIMAL as text, hence Number()
    status: row.status === "available" ? "available" : "unavailable",
  };
}

//? API status -> database status. "unavailable" is saved as "maintenance".
function toDbStatus(apiStatus) {
  if (apiStatus === "available") {
    return "available";
  }
  return "maintenance";
}

//* BOOKING

function toApiBooking(row, lines) {
  return {
    id: row.id,
    customerId: row.customer_id,
    startDate: row.start_date,
    endDate: row.end_date,
    status: row.status,
    items: lines.map((line) => ({
      equipmentId: line.equipment_id,
      quantity: line.quantity,
    })),
  };
}

// * REPORT (MongoDB)
//?MongoDB gives every document an _id (ObjectId). In the API it is called "id" and is a string.

function toApiReport(doc) {
  return {
    id: String(doc._id),
    equipmentId: doc.equipmentId,
    notes: doc.notes,
    checklist: doc.checklist,
    damageFlag: doc.damageFlag,
    createdAt: doc.createdAt,
  };
}

module.exports = { toApiEquipment, toDbStatus, toApiBooking, toApiReport };
