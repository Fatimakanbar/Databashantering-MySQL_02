//* mappers.js – översätter mellan databasen och API:ets JSON.

function toApiEquipment(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category_name,
    depot: row.depot_name,
    dailyRate: Number(row.daily_price), // ?mysql2 ger DECIMAL som text, därför Number()
    status: row.status === "available" ? "available" : "unavailable",
  };
}

//? API-status -> databasstatus. "unavailable" sparas som "maintenance".
function toDbStatus(apiStatus) {
  if (apiStatus === "available") {
    return "available";
  }
  return "maintenance";
}

//* BOKNING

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

// * RAPPORT (MongoDB)
//?MongoDB ger varje dokument ett _id (ObjectId). I API:et heter det "id" och är en text.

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
