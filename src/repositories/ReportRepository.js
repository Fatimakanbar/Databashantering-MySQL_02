//* Reads and saves reports in MongoDB.

class ReportRepository {
  constructor(collection) {
    this.collection = collection;
  }

  async create(report) {
    const doc = {
      equipmentId: report.equipmentId,
      notes: report.notes,
      checklist: report.checklist,
      damageFlag: report.damageFlag,
      createdAt: new Date(),
    };
    const result = await this.collection.insertOne(doc);
    doc._id = result.insertedId;
    return doc;
  }

  //? All reports for one equipment item, newest first.
  async findByEquipmentId(equipmentId) {
    return this.collection
      .find({ equipmentId: equipmentId })
      .sort({ createdAt: -1 })
      .toArray();
  }
}

module.exports = { ReportRepository };
