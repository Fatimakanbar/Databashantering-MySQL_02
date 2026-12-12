//* läser kategorier och depåer.

class LookupRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async findAllCategories() {
    const [rows] = await this.pool.execute(
      "SELECT id, name FROM categories ORDER BY id",
    );
    return rows;
  }

  async findAllDepots() {
    const [rows] = await this.pool.execute(
      "SELECT id, name FROM depots ORDER BY id",
    );
    return rows;
  }
}

module.exports = { LookupRepository };
