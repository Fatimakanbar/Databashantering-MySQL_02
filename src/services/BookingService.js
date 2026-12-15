//* Rules for bookings.

const { ApiError } = require("../utils/ApiError");
const { toApiBooking } = require("../utils/mappers");

const ALLOWED_STATUS_CHANGES = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["cancelled", "completed"],
  cancelled: [],
  completed: [],
};

// Number of rental days between two dates. 2026-06-01 -> 2026-06-05 = 4 days (at least 1).
function countDays(startDate, endDate) {
  const milliseconds = new Date(endDate) - new Date(startDate);
  const days = milliseconds / (1000 * 60 * 60 * 24);
  return Math.max(1, days);
}

class BookingService {
  constructor(repository) {
    this.repository = repository;
  }

  async list() {
    const bookings = await this.repository.findAllBookings();
    const lines = await this.repository.findAllLines();

    return bookings.map((booking) => {
      const bookingLines = lines.filter(
        (line) => line.booking_id === booking.id,
      );
      return toApiBooking(booking, bookingLines);
    });
  }

  //? db is used when we read inside a transaction (otherwise the pool).
  async getById(id, db) {
    const booking = await this.repository.findBookingById(id, db);
    if (!booking) {
      throw new ApiError(404, "BOOKING_NOT_FOUND", "Booking not found");
    }
    const lines = await this.repository.findLinesByBookingId(id, db);
    return toApiBooking(booking, lines);
  }

  // * bookings
  async create(booking) {
    return this.repository.withTransaction(async (conn) => {
      //* Simultaneous bookings of the same equipment then have to wait for each other.
      const prices = [];
      for (const item of booking.items) {
        const equipment = await this.repository.lockEquipment(
          item.equipmentId,
          conn,
        );

        if (!equipment || equipment.status === "retired") {
          throw new ApiError(
            400,
            "INVALID_EQUIPMENT",
            `Equipment ${item.equipmentId} does not exist`,
          );
        }
        if (equipment.status !== "available") {
          throw new ApiError(
            409,
            "EQUIPMENT_UNAVAILABLE",
            `Equipment ${item.equipmentId} is not available`,
          );
        }
        prices.push(Number(equipment.daily_price));
      }

      if (!(await this.repository.customerExists(booking.customerId, conn))) {
        throw new ApiError(
          400,
          "INVALID_CUSTOMER",
          `Customer ${booking.customerId} does not exist`,
        );
      }

      // *Is the equipment already booked on the same dates? Then it is a conflict (409).
      for (const item of booking.items) {
        const overlap = await this.repository.hasOverlap(
          item.equipmentId,
          booking.startDate,
          booking.endDate,
          conn,
        );
        if (overlap) {
          throw new ApiError(
            409,
            "BOOKING_CONFLICT",
            `Equipment ${item.equipmentId} is already booked on these dates`,
          );
        }
      }

      //* Save the booking.
      const bookingId = await this.repository.insertBooking(
        {
          customerId: booking.customerId,
          startDate: booking.startDate,
          endDate: booking.endDate,
          status: "confirmed",
        },
        conn,
      );

      const days = countDays(booking.startDate, booking.endDate);
      for (let i = 0; i < booking.items.length; i++) {
        const item = booking.items[i];
        const linePrice =
          Math.round(prices[i] * item.quantity * days * 100) / 100;
        await this.repository.insertLine(
          {
            bookingId: bookingId,
            equipmentId: item.equipmentId,
            quantity: item.quantity,
            linePrice: linePrice,
          },
          conn,
        );
      }

      return this.getById(bookingId, conn);
    });
  }

  // PATCH /api/bookings/:id/status
  async changeStatus(id, newStatus) {
    return this.repository.withTransaction(async (conn) => {
      const booking = await this.repository.findBookingForUpdate(id, conn);
      if (!booking) {
        throw new ApiError(404, "BOOKING_NOT_FOUND", "Booking not found");
      }

      const allowed = ALLOWED_STATUS_CHANGES[booking.status];
      if (!allowed.includes(newStatus)) {
        throw new ApiError(
          409,
          "INVALID_STATUS_CHANGE",
          `A ${booking.status} booking cannot change to ${newStatus}`,
        );
      }

      await this.repository.updateStatus(id, newStatus, conn);
      return this.getById(id, conn);
    });
  }
}

module.exports = { BookingService };
