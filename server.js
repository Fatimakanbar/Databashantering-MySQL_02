//* Starts the server
// ? npm start

require("dotenv").config();

const { createApp } = require("./app");
const { pool } = require("./src/db/mysql");

const port = Number(process.env.PORT || 3000);

async function start() {
  try {
    await pool.query("SELECT 1");
    console.log("MySQL: ansluten");

    const app = createApp();
    app.listen(port, () => {
      console.log(`NordicRent API: http://localhost:${port}`);
      console.log(`Swagger UI:     http://localhost:${port}/api-docs`);
    });
  } catch (error) {
    console.error(
      "Kunde inte starta. Kontrollera .env och att MySQL körs:",
      error.message,
    );
    process.exitCode = 1;
    await pool.end();
  }
}

start();
