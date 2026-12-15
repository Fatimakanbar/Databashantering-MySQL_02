//* All database access (SQL) for equipment.

const SELECT_EQUIPMENT = `
  SELECT e.id, e.name, e.daily_price, e.status,
        c.name AS category_name,
        d.name AS depot_name
  FROM equipment e
  JOIN categories c ON c.id = e.category_id
  JOIN depots d ON d.id = e.depot_id`;

const ORDER_BY = {
  name: "e.name ASC, e.id ASC",
  "-name": "e.name DESC, e.id DESC",
  dailyRate: "e.daily_price ASC, e.id ASC",
  "-dailyRate": "e.daily_price DESC, e.id DESC",
};

class EquipmentRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async findAll(filters) {
    let sql = SELECT_EQUIPMENT + " WHERE e.status <> 'retired'";
    const params = []; // Values for the ? placeholders, in the same order

    if (filters.status === "available") {
      sql += " AND e.status = 'available'";
    }
    if (filters.status === "unavailable") {
      sql += " AND e.status IN ('rented', 'maintenance')";
    }
    if (filters.category !== undefined) {
      sql += " AND c.name = ?";
      params.push(filters.category);
    }
    if (filters.depot !== undefined) {
      sql += " AND d.name = ?";
      params.push(filters.depot);
    }

    //* If no sort was sent, sort by id.
    sql += " ORDER BY " + (ORDER_BY[filters.sort] || "e.id ASC");

    const [rows] = await this.pool.execute(sql, params);
    return rows;
  }

  //* Gets one active equipment item, or null if it does not exist.
  async findById(id) {
    const [rows] = await this.pool.execute(
      SELECT_EQUIPMENT + " WHERE e.id = ? AND e.status <> 'retired'",
      [id],
    );
    return rows[0] || null;
  }

  async exists(id) {
    const [rows] = await this.pool.execute(
      "SELECT id FROM equipment WHERE id = ?",
      [id],
    );
    return rows.length > 0;
  }

  async findCategoryId(name) {
    const [rows] = await this.pool.execute(
      "SELECT id FROM categories WHERE name = ?",
      [name],
    );
    return rows.length > 0 ? rows[0].id : null;
  }

  async findDepotId(name) {
    const [rows] = await this.pool.execute(
      "SELECT id FROM depots WHERE name = ?",
      [name],
    );
    return rows.length > 0 ? rows[0].id : null;
  }

  async create(data) {
    const [result] = await this.pool.execute(
      `INSERT INTO equipment (name, category_id, depot_id, daily_price, status)
      VALUES (?, ?, ?, ?, ?)`,
      [data.name, data.categoryId, data.depotId, data.dailyRate, data.status],
    );
    return result.insertId;
  }

  async update(id, data) {
    await this.pool.execute(
      `UPDATE equipment
      SET name = ?, category_id = ?, depot_id = ?, daily_price = ?, status = ?
      WHERE id = ?`,
      [
        data.name,
        data.categoryId,
        data.depotId,
        data.dailyRate,
        data.status,
        id,
      ],
    );
  }

  async hasActiveBookings(id) {
    const [rows] = await this.pool.execute(
      `SELECT b.id
      FROM bookings b
      JOIN booking_lines l ON l.booking_id = b.id
      WHERE l.equipment_id = ?
        AND b.status IN ('pending', 'confirmed')
        AND b.end_date >= CURDATE()
      LIMIT 1`,
      [id],
    );
    return rows.length > 0;
  }

  async retire(id) {
    await this.pool.execute(
      "UPDATE equipment SET status = 'retired' WHERE id = ?",
      [id],
    );
  }
}

module.exports = { EquipmentRepository };
