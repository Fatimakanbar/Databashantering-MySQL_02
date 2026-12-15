/*
? Rules for reports.
 * The reports are in MongoDB and the equipment is in MySQL. There is no
 * foreign key between two different databases, so the service itself checks
 * that the equipment exists in MySQL (otherwise 404).
 */

const { ApiError } = require("../utils/ApiError");
const { toApiReport } = require("../utils/mappers");

class ReportService {
  // *Two repositories are passed in: one for MongoDB and one for MySQL.
  constructor(reportRepository, equipmentRepository) {
    this.reportRepository = reportRepository;
    this.equipmentRepository = equipmentRepository;
  }

  async create(report) {
    await this.checkEquipmentExists(report.equipmentId);
    const doc = await this.reportRepository.create(report);
    return toApiReport(doc);
  }

  async listForEquipment(equipmentId) {
    await this.checkEquipmentExists(equipmentId);
    const docs = await this.reportRepository.findByEquipmentId(equipmentId);
    return docs.map(toApiReport);
  }

  async checkEquipmentExists(equipmentId) {
    if (!(await this.equipmentRepository.exists(equipmentId))) {
      throw new ApiError(404, "EQUIPMENT_NOT_FOUND", "Equipment not found");
    }
  }
}

module.exports = { ReportService };
