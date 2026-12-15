//* Receives the requests – routes 2–7 (equipment).
//!routes 2–7

const express = require("express");
const { asyncRoute } = require("../middleware/asyncRoute");
const { parseId } = require("../utils/parseId");
const { requireJsonBody } = require("../utils/requireJsonBody");
const {
  validateEquipmentBody,
  validateEquipmentQuery,
} = require("../validators/equipment");

function createEquipmentRouter(service) {
  const router = express.Router();

  router.get(
    "/",
    asyncRoute(async (req, res) => {
      const filters = validateEquipmentQuery(req.query);
      const equipment = await service.list(filters);
      res.status(200).json(equipment);
    }),
  );

  router.get(
    "/:id",
    asyncRoute(async (req, res) => {
      const id = parseId(req.params.id);
      const equipment = await service.getById(id);
      res.status(200).json(equipment);
    }),
  );

  router.post(
    "/",
    asyncRoute(async (req, res) => {
      requireJsonBody(req);
      const data = validateEquipmentBody(req.body, { partial: false });
      const created = await service.create(data);
      res.location(`/api/equipment/${created.id}`); // *Where the new resource can be read
      res.status(201).json(created);
    }),
  );

  router.put(
    "/:id",
    asyncRoute(async (req, res) => {
      const id = parseId(req.params.id);
      requireJsonBody(req);
      const data = validateEquipmentBody(req.body, { partial: false });
      const updated = await service.replace(id, data);
      res.status(200).json(updated);
    }),
  );

  router.patch(
    "/:id",
    asyncRoute(async (req, res) => {
      const id = parseId(req.params.id);
      requireJsonBody(req);
      const changes = validateEquipmentBody(req.body, { partial: true });
      const updated = await service.patch(id, changes);
      res.status(200).json(updated);
    }),
  );

  router.delete(
    "/:id",
    asyncRoute(async (req, res) => {
      const id = parseId(req.params.id);
      await service.remove(id);
      res.status(204).send();
    }),
  );

  return router;
}

module.exports = { createEquipmentRouter };
