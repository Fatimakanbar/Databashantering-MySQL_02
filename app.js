//* Builds the Express app

const path = require("node:path");
const fs = require("node:fs");
const express = require("express");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yaml");

// *Databases
const { pool } = require("./src/db/mysql");
const { reportsCollection } = require("./src/db/mongo");

//* Repositories (database)
const {
  EquipmentRepository,
} = require("./src/repositories/EquipmentRepository");
const { BookingRepository } = require("./src/repositories/BookingRepository");
const { LookupRepository } = require("./src/repositories/LookupRepository");
const { ReportRepository } = require("./src/repositories/ReportRepository");

// *Services (rules)
const { EquipmentService } = require("./src/services/EquipmentService");
const { BookingService } = require("./src/services/BookingService");
const { ReportService } = require("./src/services/ReportService");

// * Routes (HTTP)
const { createEquipmentRouter } = require("./src/routes/equipment.routes");
const { createLookupRouter } = require("./src/routes/lookup.routes");
const { createBookingRouter } = require("./src/routes/booking.routes");
const { createReportRouter } = require("./src/routes/report.routes");

// *Error handling
const {
  notFoundHandler,
  errorHandler,
} = require("./src/middleware/errorHandler");

function createApp() {
  const app = express();

  app.use(express.json({ limit: "16kb" }));

  const equipmentRepository = new EquipmentRepository(pool);
  const lookupRepository = new LookupRepository(pool);
  const equipmentService = new EquipmentService(
    equipmentRepository,
    lookupRepository,
  );

  const bookingService = new BookingService(new BookingRepository(pool));
  const reportService = new ReportService(
    new ReportRepository(reportsCollection()),
    equipmentRepository,
  );

  //* Shows that the API is responding
  app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok", service: "NordicRent API v2" });
  });

  app.use("/api/equipment", createEquipmentRouter(equipmentService));
  app.use("/api", createLookupRouter(lookupRepository));
  app.use("/api/bookings", createBookingRouter(bookingService));
  app.use("/api/reports", createReportRouter(reportService));

  const yamlText = fs.readFileSync(
    path.join(__dirname, "docs", "openapi.yaml"),
    "utf8",
  );
  const openapiDocument = YAML.parse(yamlText);
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openapiDocument));

  app.use(express.static(path.join(__dirname, "public")));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
