//* SQL-frågor och transaktioner för bokningar.

class BookingRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async withTransaction(work) {
    const conn = await this.pool.getConnection();
    try {
      await conn.beginTransaction();
      const result = await work(conn);
      await conn.commit();
      return result;
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  async findAllBookings() {
    const [rows] = await this.pool.execute(
      "SELECT id, customer_id, start_date, end_date, status FROM bookings ORDER BY id",
    );
    return rows;
  }

  async findAllLines() {
    const [rows] = await this.pool.execute(
      "SELECT booking_id, equipment_id, quantity FROM booking_lines ORDER BY id",
    );
    return rows;
  }

  async findBookingById(id, db = this.pool) {
    const [rows] = await db.execute(
      "SELECT id, customer_id, start_date, end_date, status FROM bookings WHERE id = ?",
      [id],
    );
    return rows[0] || null;
  }

  async findLinesByBookingId(bookingId, db = this.pool) {
    const [rows] = await db.execute(
      "SELECT booking_id, equipment_id, quantity FROM booking_lines WHERE booking_id = ? ORDER BY id",
      [bookingId],
    );
    return rows;
  }

  async lockEquipment(equipmentId, conn) {
    const [rows] = await conn.execute(
      "SELECT id, daily_price, status FROM equipment WHERE id = ? FOR UPDATE",
      [equipmentId],
    );
    return rows[0] || null;
  }

  async customerExists(customerId, conn) {
    const [rows] = await conn.execute("SELECT id FROM customers WHERE id = ?", [
      customerId,
    ]);
    return rows.length > 0;
  }

  async hasOverlap(equipmentId, startDate, endDate, conn) {
    const [rows] = await conn.execute(
      `SELECT b.id
      FROM bookings b
      JOIN booking_lines l ON l.booking_id = b.id
      WHERE l.equipment_id = ?
        AND b.status IN ('pending', 'confirmed')
        AND b.start_date <= ?
        AND b.end_date >= ?
      LIMIT 1`,
      [equipmentId, endDate, startDate],
    );
    return rows.length > 0;
  }

  async insertBooking(booking, conn) {
    const [result] = await conn.execute(
      "INSERT INTO bookings (customer_id, start_date, end_date, status) VALUES (?, ?, ?, ?)",
      [booking.customerId, booking.startDate, booking.endDate, booking.status],
    );
    return result.insertId;
  }

  async insertLine(line, conn) {
    await conn.execute(
      "INSERT INTO booking_lines (booking_id, equipment_id, quantity, line_price) VALUES (?, ?, ?, ?)",
      [line.bookingId, line.equipmentId, line.quantity, line.linePrice],
    );
  }

  async findBookingForUpdate(id, conn) {
    const [rows] = await conn.execute(
      "SELECT id, status FROM bookings WHERE id = ? FOR UPDATE",
      [id],
    );
    return rows[0] || null;
  }

  async updateStatus(id, status, conn) {
    await conn.execute("UPDATE bookings SET status = ? WHERE id = ?", [
      status,
      id,
    ]);
  }
}

module.exports = { BookingRepository };
