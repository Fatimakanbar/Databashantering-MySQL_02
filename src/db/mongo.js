//*anslutning till MongoDB.

const { MongoClient } = require("mongodb");
const client = new MongoClient(
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017",
  {
    serverSelectionTimeoutMS: 3000,
  },
);

function reportsCollection() {
  const db = client.db(process.env.MONGO_DB || "nordicrent");
  return db.collection("condition_reports");
}

module.exports = { client, reportsCollection };
