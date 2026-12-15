# NordicRent API v2

REST API for renting out outdoor equipment. Built with **Node.js + Express**, **MySQL** (equipment, categories, depots, customers, bookings) and **MongoDB** (equipment reports). The API is documented with **OpenAPI 3** and shown in **Swagger UI**. The frontend in `public/` uses the same API.

---

## 1. Requirements

| Program | Version                                   |
| ------- | ----------------------------------------- |
| Node.js | 20 or newer (tested with 26)              |
| MySQL   | 8 or newer (tested with 9.7), port 3306   |
| MongoDB | 6 or newer, running locally on port 27017 |

MongoDB is only needed for the report routes. The server starts without it, but it does not start without MySQL.

---

## 2. Getting started

Open a terminal in the project folder (the folder that contains `package.json`) and follow the steps for your system.

> **Warning:** `setup.sql` deletes and recreates the `nordicrent` database, and `seed.sql` replaces all its data. Run them the first time, or when you want to reset the test data.

### Windows (PowerShell)

1. Install [Node.js](https://nodejs.org), [MySQL](https://dev.mysql.com/downloads/) and [MongoDB Community](https://www.mongodb.com/try/download/community).

2. Start the databases. Open PowerShell **as administrator**. The MySQL service name depends on the version, for example `MySQL80` or `MySQL97`:

   ```powershell
   Start-Service MySQL97
   Start-Service MongoDB
   ```

3. Install the packages and create `.env`:

   ```powershell
   npm install
   ```

   Copy-Item .env.example .env
   Open `.env` and fill in `DB_PASSWORD` (see [The .env file](#3-the-env-file)).

4. Create the database and add the test data. Enter your MySQL **root** password when asked. Change `9.7` if you have another version:

   ```powershell
   cmd /c '"C:\Program Files\MySQL\MySQL Server 9.7\bin\mysql.exe" -u root -p --default-character-set=utf8mb4 < database\setup.sql'
   cmd /c '"C:\Program Files\MySQL\MySQL Server 9.7\bin\mysql.exe" -u root -p --default-character-set=utf8mb4 nordicrent < database\seed.sql'
   ```

5. Start the server:

   ```powershell
   npm start
   ```

### macOS (Terminal)

1. Install everything with [Homebrew](https://brew.sh):

   ```bash
   brew install node mysql
   brew tap mongodb/brew
   brew install mongodb-community
   ```

2. Start the databases:

   ```bash
   brew services start mysql
   brew services start mongodb-community
   ```

3. Install the packages and create `.env`:

   ```bash
   npm install
   ```

   cp .env.example .env
   Open `.env` and fill in `DB_PASSWORD` (see [The .env file](#3-the-env-file)).

4. Create the database and add the test data. If your root user has no password, just press Enter:

   ```bash
   mysql -u root -p --default-character-set=utf8mb4 < database/setup.sql
   mysql -u root -p --default-character-set=utf8mb4 nordicrent < database/seed.sql
   ```

5. Start the server:

   ```bash
   npm start
   ```

### Linux (Ubuntu)

1. Install MySQL with the command below. Install Node.js 20 or newer from [nodejs.org](https://nodejs.org/en/download) and MongoDB by following the [official guide](https://www.mongodb.com/docs/manual/administration/install-on-linux/).

   ```bash
   sudo apt update
   sudo apt install mysql-server
   ```

2. Start the databases:

   ```bash
   sudo systemctl start mysql
   sudo systemctl start mongod
   ```

3. Install the packages and create `.env`:

   ```bash
   npm install
   ```

   cp .env.example .env
   Open `.env` and fill in `DB_PASSWORD` (see [The .env file](#3-the-env-file)).

4. Create the database and add the test data. On Ubuntu the MySQL root user normally logs in with `sudo`:

   ```bash
   sudo mysql --default-character-set=utf8mb4 < database/setup.sql
   sudo mysql --default-character-set=utf8mb4 nordicrent < database/seed.sql
   ```

5. Start the server:

   ```bash
   npm start
   ```

### Check that it works (all systems)

| Address                          | What                                            |
| -------------------------------- | ----------------------------------------------- |
| http://localhost:3000/           | Frontend (list, create, edit, delete equipment) |
| http://localhost:3000/api/health | Check that the API responds                     |
| http://localhost:3000/api-docs   | Swagger UI (the documentation)                  |

Stop the server with **Ctrl + C** in the terminal. The next time, you only need to start the databases and run `npm start`.

---

## 3. The .env file

`.env` holds the settings for your computer. It contains a password, so it must never be committed or handed in.

| Variable      | Meaning                                                                                      |
| ------------- | -------------------------------------------------------------------------------------------- |
| `PORT`        | Port for the API (3000)                                                                      |
| `DB_HOST`     | MySQL address (127.0.0.1)                                                                    |
| `DB_PORT`     | MySQL port (3306)                                                                            |
| `DB_USER`     | MySQL user created by `setup.sql` (`nordicrent_app`)                                         |
| `DB_PASSWORD` | Must match the password after `IDENTIFIED BY` in `database/setup.sql`, not the root password |
| `DB_NAME`     | Database name (`nordicrent`)                                                                 |
| `MONGO_URI`   | MongoDB address                                                                              |
| `MONGO_DB`    | MongoDB database name                                                                        |

---

## 4. Troubleshooting

| Problem                                   | Solution                                                                            |
| ----------------------------------------- | ----------------------------------------------------------------------------------- |
| `ECONNREFUSED` on port 3306               | MySQL is not running. Start it (step 2).                                            |
| `Access denied for user 'nordicrent_app'` | `DB_PASSWORD` in `.env` does not match `setup.sql`.                                 |
| `Unknown database 'nordicrent'`           | Run `setup.sql` and `seed.sql` (step 4).                                            |
| `EADDRINUSE` on port 3000                 | Another program uses the port. Stop it, or change `PORT` in `.env`.                 |
| `npm.ps1 cannot be loaded` (Windows)      | Run `npm.cmd install` and `npm.cmd start` instead.                                  |
| Report routes give 500                    | MongoDB is not running. Start it (step 2).                                          |
| 400 `UNKNOWN_CATEGORY` or `UNKNOWN_DEPOT` | The name does not exist in the database. The error message lists the allowed names. |

---

## 5. Folder structure

```text
NordicRent_slut_projectet/
├── server.js            # Starts the server: reads .env, tests MySQL, opens the port
├── app.js               # Builds the Express app: JSON, routes, Swagger UI, frontend, errors
├── package.json         # Project name, packages and "npm start"
├── .env.example         # Template for .env
├── README.md            # This file
├── STARTING_POINT.md    # What came from the MySQL course and what is new
├── MANUAL_CHECKS.md     # Log of manual tests in Postman and Swagger UI
│
├── database/            # SQL files from the MySQL course
│   ├── setup.sql        #   Creates the database, the tables and the user nordicrent_app
│   ├── seed.sql         #   Test data
│   └── queries.sql      #   Practice queries from the MySQL course
│
├── docs/
│   └── openapi.yaml     # OpenAPI 3 description of all 15 routes (shown at /api-docs)
│
├── postman/             # Collection and environment to import into Postman
├── public/              # Frontend (HTML, CSS, JS)
│
└── src/                 # All backend code
    ├── db/              # Connections to MySQL and MongoDB
    ├── routes/          # HTTP: reads req, calls the service, chooses the status code
    ├── services/        # Business rules (what is allowed?)
    ├── repositories/    # SQL and MongoDB calls (no HTTP here)
    ├── validators/      # Checks data from the client before anything is saved
    ├── middleware/      # asyncRoute (passes errors on) and errorHandler (JSON errors)
    └── utils/           # ApiError, parseId, requireJsonBody and mappers
```

---

## 6. Architecture: route → service → repository

```text
Postman / browser / Swagger UI
        │
        ▼
  routes/       HTTP: reads req.params, req.query, req.body. Chooses 200/201/204.
        │
        ▼
  services/     Rules: does the customer exist? is the equipment already booked?
        │
        ▼
  repositories/ SQL with ? parameters, transactions and MongoDB calls
        │
        ▼
  MySQL / MongoDB
```

- **Classes:**
  - `EquipmentRepository` contains the SQL for equipment, such as `findAll` and `findById`. It knows nothing about HTTP.
  - `EquipmentService` contains the rules. It gives 404 if the equipment is missing and 400 if the category or depot does not exist.
  - The other classes work the same way: `BookingRepository`, `BookingService`, `LookupRepository`, `ReportRepository` and `ReportService`. `ApiError` is the error class.
- **Constructor:** `constructor(repository, lookupRepository)` in `EquipmentService` saves the repositories in `this.repository` and `this.lookupRepository`, so the methods can use them.
- **Dependency injection** (in `app.js`): the service receives its repositories from outside, so it does not need to know how the database is connected.
  ```js
  const equipmentRepository = new EquipmentRepository(pool);
  const lookupRepository = new LookupRepository(pool);
  const equipmentService = new EquipmentService(
    equipmentRepository,
    lookupRepository,
  );
  ```
- **Errors:** expected errors are thrown as `ApiError` and turned into JSON in `errorHandler.js`:
  `{"error":{"code":"INVALID_ID","message":"ID must be a positive integer"}}`. Unexpected errors give 500 without SQL text or a stack trace.

---

## 7. All 15 routes

|  No | Method | Address                                                       | Success        |
| --: | ------ | ------------------------------------------------------------- | -------------- |
|   1 | GET    | `/api/health`                                                 | 200            |
|   2 | GET    | `/api/equipment` (`?status=` `?category=` `?depot=` `?sort=`) | 200 array      |
|   3 | GET    | `/api/equipment/:id`                                          | 200            |
|   4 | POST   | `/api/equipment`                                              | 201 + Location |
|   5 | PUT    | `/api/equipment/:id`                                          | 200            |
|   6 | PATCH  | `/api/equipment/:id`                                          | 200            |
|   7 | DELETE | `/api/equipment/:id`                                          | 204            |
|   8 | GET    | `/api/categories`                                             | 200 array      |
|   9 | GET    | `/api/depots`                                                 | 200 array      |
|  10 | GET    | `/api/bookings`                                               | 200 array      |
|  11 | GET    | `/api/bookings/:id`                                           | 200            |
|  12 | POST   | `/api/bookings`                                               | 201 + Location |
|  13 | PATCH  | `/api/bookings/:id/status`                                    | 200            |
|  14 | POST   | `/api/reports`                                                | 201            |
|  15 | GET    | `/api/reports/equipment/:id`                                  | 200 array      |

### Important rules

- **Equipment:** `name`, `category` and `depot` are text with at least 2 characters. `category` and `depot` must exist in `/api/categories` and `/api/depots`. `dailyRate` is a number above 0, at most 100000, with at most two decimals. `status` is `available` or `unavailable` (saved as `maintenance` in the database).
- **Sorting:** `sort` can only be `name`, `-name`, `dailyRate` or `-dailyRate` (whitelist).
- **DELETE = retire:** the equipment gets the status `retired`. The row is kept so that the booking history is preserved, but it is never shown again (GET gives 404). Equipment with an active booking cannot be deleted → **409**.
- **Bookings:** saved in **one transaction** (booking + lines, COMMIT or ROLLBACK). The server sets the id, the status `confirmed` and the price (daily price × quantity × days). The equipment rows are locked with `FOR UPDATE`, so two simultaneous bookings cannot double-book.
  - Unknown customer or equipment → 400
  - Equipment already booked on the same dates → **409** `BOOKING_CONFLICT`
- **Status changes:** `pending → confirmed/cancelled`, `confirmed → cancelled/completed`. All others → **409** `INVALID_STATUS_CHANGE`.
- **Reports:** saved in MongoDB. The equipment must exist in MySQL, otherwise 404. `_id` is shown as `id`.

### Status codes

| Code            | When                                                               |
| --------------- | ------------------------------------------------------------------ |
| 200 / 201 / 204 | Read or updated / created / deleted                                |
| 400             | Invalid ID, invalid data, unknown field, broken JSON               |
| 404             | The resource or address does not exist                             |
| 409             | Double booking, forbidden status change, deleting booked equipment |
| 413             | The JSON body is larger than 16 KB                                 |
| 415             | Wrong `Content-Type` (not `application/json`)                      |
| 500             | Unexpected server error (details only in the terminal)             |

---

## 8. Example requests

The test data is in Swedish, so category names such as `Tält` (tent) must be written exactly like this.

**Create equipment** – `POST /api/equipment`

```json
{
  "name": "Tält 3p Lätt",
  "category": "Tält",
  "depot": "NordicRent City",
  "dailyRate": 179,
  "status": "available"
}
```

Response: `201 Created` with the header `Location: /api/equipment/9` and the created object, including its `id`.

**Change one field** – `PATCH /api/equipment/9` with `{ "dailyRate": 159 }` → 200

**Create a booking** – `POST /api/bookings`

```json
{
  "customerId": 1,
  "startDate": "2026-12-20",
  "endDate": "2026-12-21",
  "items": [{ "equipmentId": 1, "quantity": 1 }]
}
```

The same request again → `409 {"error":{"code":"BOOKING_CONFLICT", ...}}`

**Cancel a booking** – `PATCH /api/bookings/4/status` with `{ "status": "cancelled" }` → 200

**Create a report** – `POST /api/reports`

```json
{
  "equipmentId": 1,
  "notes": "Checked the straps",
  "checklist": ["straps", "buckles"],
  "damageFlag": false
}
```

---

## 9. Postman

1. In Postman, choose **Import** and select both files in `postman/`.
2. Select the environment **NordicRent Local** in the top right corner.
3. Send the requests one at a time with **Send**. The body is sent as **raw → JSON**.
4. After `POST create equipment`, copy `id` from the response to the variable `newEquipmentId`. After `POST booking with line items`, copy `id` to `newBookingId`.
5. Run `POST overlapping booking -> 409` **before** you cancel the booking.
