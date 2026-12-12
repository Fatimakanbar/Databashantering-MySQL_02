//? affärsregler Här bestäms vad som är tillåtet    // regler för utrustning.
/*
 * Regler:
 *   - Saknad utrustning ger 404.
 *   - Kategori och depå måste finnas i databasen (annars 400).
 *   - DELETE = "retire". Utrustning med aktiv bokning kan inte tas bort (409).
 */

const { ApiError } = require("../utils/ApiError");
const { toApiEquipment, toDbStatus } = require("../utils/mappers");

class EquipmentService {
  constructor(repository, lookupRepository) {
    this.repository = repository;
    this.lookupRepository = lookupRepository;
  }

  async list(filters) {
    const rows = await this.repository.findAll(filters);
    return rows.map(toApiEquipment); // Gör om varje databasrad till API-format
  }

  async getById(id) {
    const row = await this.repository.findById(id);
    if (!row) {
      throw new ApiError(404, "EQUIPMENT_NOT_FOUND", "Equipment not found");
    }
    return toApiEquipment(row);
  }
  async create(data) {
    const dbData = await this.toDbData(data);
    const newId = await this.repository.create(dbData);
    return this.getById(newId);
  }

  async replace(id, data) {
    await this.getById(id); // *visar 404 om utrustningen inte finns
    const dbData = await this.toDbData(data);
    await this.repository.update(id, dbData);
    return this.getById(id);
  }

  async patch(id, changes) {
    const current = await this.getById(id);
    const merged = { ...current, ...changes };
    return this.replace(id, merged);
  }

  async remove(id) {
    await this.getById(id);

    if (await this.repository.hasActiveBookings(id)) {
      throw new ApiError(
        409,
        "EQUIPMENT_HAS_ACTIVE_BOOKINGS",
        "Equipment has active bookings and cannot be removed",
      );
    }

    await this.repository.retire(id);
  }

  async toDbData(data) {
    const categoryId = await this.repository.findCategoryId(data.category);
    if (categoryId === null) {
      const categories = await this.lookupRepository.findAllCategories();
      const names = categories.map((category) => category.name).join(", ");
      throw new ApiError(
        400,
        "UNKNOWN_CATEGORY",
        `Category "${data.category}" does not exist. Use one of: ${names}`,
      );
    }

    const depotId = await this.repository.findDepotId(data.depot);
    if (depotId === null) {
      const depots = await this.lookupRepository.findAllDepots();
      const names = depots.map((depot) => depot.name).join(", ");
      throw new ApiError(
        400,
        "UNKNOWN_DEPOT",
        `Depot "${data.depot}" does not exist. Use one of: ${names}`,
      );
    }

    return {
      name: data.name,
      categoryId: categoryId,
      depotId: depotId,
      dailyRate: data.dailyRate,
      status: toDbStatus(data.status),
    };
  }
}

module.exports = { EquipmentService };
