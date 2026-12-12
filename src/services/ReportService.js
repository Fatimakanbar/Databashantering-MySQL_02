/*
? regler för rapporter.
 * Rapporterna ligger i MongoDB och utrustningen i MySQL. Det finns ingen
 * foreign key mellan två olika databaser, så servicen kontrollerar själv
 * att utrustningen finns i MySQL (annars 404).
 */

const { ApiError } = require("../utils/ApiError");
const { toApiReport } = require("../utils/mappers");

class ReportService {
  // *Två repositories skickas in: ett för MongoDB och ett för MySQL.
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
