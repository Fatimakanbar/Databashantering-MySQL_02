# NordicRent API v2

REST API för uthyrning av friluftsutrustning. Byggt med **Node.js + Express**, **MySQL** (utrustning, kategorier, depåer, kunder, bokningar) och **MongoDB** (utrustningsrapporter). API:t dokumenteras med **OpenAPI 3** och visas i **Swagger UI**. Den färdiga frontend (i `public/`) använder samma API.

---

## 1. Mappstruktur

```text
NordicRent-API-v2-enkel/
├── server.js            # Startar servern: läser .env, testar MySQL, öppnar porten
├── app.js               # Bygger Express-appen: JSON, routes, Swagger UI, frontend, felhantering
├── package.json         # Projektets namn, paket och "npm start"
├── .env.example         # Mall för .env (inga riktiga lösenord)
├── README.md            # Den här filen
├── STARTING_POINT.md    # Vad som fanns från MySQL-kursen och vad som är nytt
├── MANUAL_CHECKS.md     # Logg över manuella tester i Postman och Swagger UI
│
├── database/            # SQL-filer från MySQL-kursen (återanvända, inte ändrade)
│   ├── setup.sql        #   Skapar databasen nordicrent, tabeller och användaren nordicrent_app
│   ├── seed.sql         #   Testdata (kategorier, depåer, utrustning, kunder, bokningar)
│   └── queries.sql      #   Övningsfrågor från MySQL-kursen
│
├── docs/                # Dokumentation
│   └── openapi.yaml     #   OpenAPI 3-beskrivning av alla 15 routes (visas på /api-docs)
│
├── postman/             # Postman-filer att importera
│   ├── NordicRent_API_v2.postman_collection.json   # Alla anrop (lyckade + fel)
│   └── NordicRent_Local.postman_environment.json   # Variabler: baseUrl, equipmentId ...
│
├── public/              # Färdig frontend (HTML, CSS, JS) – visas på http://localhost:3000/
│
└── src/                 # All backendkod
    ├── db/              # Anslutningar till databaserna
    │   ├── mysql.js     #   MySQL-pool (mysql2/promise)
    │   └── mongo.js     #   MongoDB-klient och collectionen condition_reports
    ├── routes/          # HTTP: läser req, anropar service, väljer statuskod
    │   ├── equipment.routes.js   # Route 2–7
    │   ├── lookup.routes.js      # Route 8–9
    │   ├── booking.routes.js     # Route 10–13
    │   └── report.routes.js      # Route 14–15
    ├── services/        # Affärsregler (vad är tillåtet?)
    │   ├── EquipmentService.js
    │   ├── BookingService.js
    │   └── ReportService.js
    ├── repositories/    # SQL och MongoDB-anrop (ingen HTTP här)
    │   ├── EquipmentRepository.js
    │   ├── BookingRepository.js  # + withTransaction (COMMIT/ROLLBACK)
    │   ├── LookupRepository.js
    │   └── ReportRepository.js
    ├── validators/      # Kontrollerar data från klienten innan något sparas
    │   ├── equipment.js #   validateEquipmentBody, validateEquipmentQuery
    │   ├── booking.js   #   validateBookingBody, validateStatusBody
    │   └── report.js    #   validateReportBody
    ├── middleware/      # Körs av Express mitt i ett anrop
    │   ├── asyncRoute.js    # Skickar async-fel vidare till felhanteraren
    │   └── errorHandler.js  # 404 för okända adresser + gemensamt JSON-felformat
    └── utils/           # Små hjälpfunktioner
        ├── ApiError.js        # Egen felklass med status och felkod
        ├── parseId.js         # "7" -> 7, stoppar ogiltiga ID:n (400)
        ├── requireJsonBody.js # Kräver Content-Type: application/json (415)
        └── mappers.js         # Databas -> API-JSON (toApiEquipment, toApiBooking ...)
```

---

## 2. Arkitektur: route → service → repository

```text
Postman / webbläsare / Swagger UI
        │
        ▼
  routes/       HTTP: läser req.params, req.query, req.body. Väljer 200/201/204.
        │
        ▼
  services/     Regler: finns kunden? är utrustningen redan bokad? (400/404/409)
        │
        ▼
  repositories/ SQL med ?-parametrar, transaktioner och MongoDB-anrop
        │
        ▼
  MySQL / MongoDB
```

- **Klasser:** `EquipmentRepository`, `EquipmentService`, `BookingRepository`, `BookingService`, `LookupRepository`, `ReportRepository`, `ReportService` och felklassen `ApiError`.
- **Dependency injection** (i `app.js`):
  ```js
  const equipmentRepository = new EquipmentRepository(pool);
  const lookupRepository = new LookupRepository(pool);
  const equipmentService = new EquipmentService(
    equipmentRepository,
    lookupRepository,
  );
  ```
  `constructor(repository, lookupRepository)` sparar repositoryn i `this.repository` och `this.lookupRepository`. Servicen vet då inte hur databasen ansluts – den får sitt repository utifrån.
- **Fel:** alla fel kastas som `ApiError` och görs om till JSON i `errorHandler.js`:
  `{"error":{"code":"INVALID_ID","message":"ID must be a positive integer"}}`. Oväntade fel ger 500 utan SQL-text eller stacktrace.

---

## 3. Krav

| Program | Version (testat med)                     |
| ------- | ---------------------------------------- |
| Node.js | 20 eller nyare (testat med 26)           |
| MySQL   | 8 eller nyare (testat med 9.7)           |
| MongoDB | 6 eller nyare, körs lokalt på port 27017 |

---

## 4. Installation

1. **Installera paketen** i projektmappen:
   ```powershell
    npm install
   ```
2. **Skapa `.env`** genom att kopiera `.env.example` och skriva in ditt lösenord:

## 5. Starta servern

```powershell
    npm start
```

---

| Adress                           | Vad                                                |
| -------------------------------- | -------------------------------------------------- |
| http://localhost:3000/           | Frontend (lista, skapa, ändra, ta bort utrustning) |
| http://localhost:3000/api/health | Kontroll att API:t svarar                          |
| http://localhost:3000/api-docs   | Swagger UI (dokumentationen)                       |

---

## 6. Alla 15 routes

|  Nr | Metod  | Adress                                                        | Lyckat svar    |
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

### Viktiga regler

- **Utrustning:** `name`, `category`, `depot`: text med minst 2 tecken. `category` och `depot` måste finnas i `/api/categories` och `/api/depots`. `dailyRate`: tal > 0, högst 100000, högst två decimaler. `status`: `available` eller `unavailable` (i databasen sparas `unavailable` som `maintenance`).
- **Sortering:** `sort` får bara vara `name`, `-name`, `dailyRate`, `-dailyRate` (vitlista).
- **DELETE = retire:** utrustningen får status `retired` i databasen. Raden finns kvar så att bokningshistoriken bevaras, men den visas aldrig mer (GET ger 404). Utrustning med en aktiv bokning kan inte tas bort → **409**.
- **Bokning:** sparas i **en transaktion** (bokning + rader, COMMIT eller ROLLBACK). Servern sätter id, status `confirmed` och pris (dagspris × antal × dagar). Utrustningsraderna låses med `FOR UPDATE` så att två samtidiga bokningar inte kan dubbelboka.
  - Okänd kund eller utrustning → 400
  - Utrustningen redan bokad under samma datum → **409** `BOOKING_CONFLICT`
- **Statusbyten:** `pending → confirmed/cancelled`, `confirmed → cancelled/completed`. Övriga → **409** `INVALID_STATUS_CHANGE`.
- **Rapporter:** sparas i MongoDB. Utrustningen måste finnas i MySQL, annars 404. `_id` visas som `id`.

### Statuskoder

| Kod             | När                                                                  |
| --------------- | -------------------------------------------------------------------- |
| 200 / 201 / 204 | Lyckad läsning/ändring / skapad / borttagen                          |
| 400             | Ogiltigt ID, ogiltig data, okänt fält, trasig JSON                   |
| 404             | Resursen eller adressen finns inte                                   |
| 409             | Dubbelbokning, otillåtet statusbyte, borttagning av bokad utrustning |
| 413             | JSON-bodyn är större än 16 KB                                        |
| 415             | Fel `Content-Type` (inte `application/json`)                         |
| 500             | Oväntat serverfel (detaljer bara i terminalen)                       |

---

## 7. Exempelanrop

**Skapa utrustning** – `POST /api/equipment`

```json
{
  "name": "Tält 3p Lätt",
  "category": "Tält",
  "depot": "NordicRent City",
  "dailyRate": 179,
  "status": "available"
}
```

Svar `201 Created`, header `Location: /api/equipment/9`:

```json
{
  "id": 9,
  "name": "Tält 3p Lätt",
  "category": "Tält",
  "depot": "NordicRent City",
  "dailyRate": 179,
  "status": "available"
}
```

**Ändra ett fält** – `PATCH /api/equipment/9` med `{ "dailyRate": 159 }` → 200

**Skapa bokning** – `POST /api/bookings`

```json
{
  "customerId": 1,
  "startDate": "2026-12-20",
  "endDate": "2026-12-21",
  "items": [{ "equipmentId": 1, "quantity": 1 }]
}
```

Samma anrop igen → `409 {"error":{"code":"BOOKING_CONFLICT", ...}}`

**Avboka** – `PATCH /api/bookings/4/status` med `{ "status": "cancelled" }` → 200

**Rapport** – `POST /api/reports`

```json
{
  "equipmentId": 1,
  "notes": "Kontrollerat remmar",
  "checklist": ["remmar", "spännen"],
  "damageFlag": false
}
```

---

## 8. Postman

1. Postman → **Import** → välj båda filerna i `postman/`.
2. Välj environment **NordicRent Local** uppe till höger.
3. Skicka anropen ett i taget med **Send**. Body skickas som **raw → JSON**.
4. Efter `POST create equipment`: kopiera `id` från svaret till variabeln `newEquipmentId`. Efter `POST booking with line items`: kopiera `id` till `newBookingId`.
5. Kör `POST overlapping booking -> 409` **innan** du avbokar bokningen.
6. Spara och exportera din egen Collection och Environment (Export → Collection v2.1) till `postman/`.
