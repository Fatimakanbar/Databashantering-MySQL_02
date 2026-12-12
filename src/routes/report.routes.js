// * FIL:  report.routes.js – routes 14–15 (MongoDB-rapporter).

//!routes 14–15

const express = require("express");
const { asyncRoute } = require("../middleware/asyncRoute");
const { parseId } = require("../utils/parseId");
const { requireJsonBody } = require("../utils/requireJsonBody");
const { validateReportBody } = require("../validators/report");

function createReportRouter(service) {
  const router = express.Router();

  router.post(
    "/",
    asyncRoute(async (req, res) => {
      requireJsonBody(req);
      const data = validateReportBody(req.body);
      const created = await service.create(data);
      res.status(201).json(created);
    }),
  );

  router.get(
    "/equipment/:id",
    asyncRoute(async (req, res) => {
      const equipmentId = parseId(req.params.id);
      const reports = await service.listForEquipment(equipmentId);
      res.status(200).json(reports);
    }),
  );

  return router;
}

module.exports = { createReportRouter };
