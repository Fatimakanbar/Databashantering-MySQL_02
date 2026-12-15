//* FILE: lookup.routes.js – routes 8–9 (categories and depots).
//! routes 8–9

const express = require("express");
const { asyncRoute } = require("../middleware/asyncRoute");

function createLookupRouter(lookupRepository) {
  const router = express.Router();

  router.get(
    "/categories",
    asyncRoute(async (req, res) => {
      const categories = await lookupRepository.findAllCategories();
      res.status(200).json(categories);
    }),
  );

  router.get(
    "/depots",
    asyncRoute(async (req, res) => {
      const depots = await lookupRepository.findAllDepots();
      res.status(200).json(depots);
    }),
  );

  return router;
}

module.exports = { createLookupRouter };
