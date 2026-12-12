//! routes 10–13 (bokningar).

const express = require("express");
const { asyncRoute } = require("../middleware/asyncRoute");
const { parseId } = require("../utils/parseId");
const { requireJsonBody } = require("../utils/requireJsonBody");
const {
  validateBookingBody,
  validateStatusBody,
} = require("../validators/booking");

function createBookingRouter(service) {
  const router = express.Router();

  router.get(
    "/",
    asyncRoute(async (req, res) => {
      const bookings = await service.list();
      res.status(200).json(bookings);
    }),
  );

  router.get(
    "/:id",
    asyncRoute(async (req, res) => {
      const id = parseId(req.params.id);
      const booking = await service.getById(id);
      res.status(200).json(booking);
    }),
  );

  router.post(
    "/",
    asyncRoute(async (req, res) => {
      requireJsonBody(req);
      const data = validateBookingBody(req.body);
      const created = await service.create(data);
      res.location(`/api/bookings/${created.id}`);
      res.status(201).json(created);
    }),
  );
  router.patch(
    "/:id/status",
    asyncRoute(async (req, res) => {
      const id = parseId(req.params.id);
      requireJsonBody(req);
      const { status } = validateStatusBody(req.body);
      const updated = await service.changeStatus(id, status);
      res.status(200).json(updated);
    }),
  );

  return router;
}

module.exports = { createBookingRouter };
