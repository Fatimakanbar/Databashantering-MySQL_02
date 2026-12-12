# STARTING_POINT – utgångsläge och vad som är nytt i API v2

## 1. Det som fanns i `projektet SQL_slutprojekt`

**Databas (återanvänd utan ändringar)**

- `database/setup.sql` skapar MySQL-databasen `nordicrent` med tabellerna `customers`, `depots`, `categories`, `equipment`, `bookings` och `booking_lines`. Där finns primärnycklar, främmande nycklar, CHECK-regler (t.ex. `end_date >= start_date`) och en egen användare, `nordicrent_app` (inte root).
- `database/seed.sql` innehåller testdata och `database/queries.sql` övningsfrågorna (JOIN, nästlade SELECT, GROUP BY).
- MongoDB-databasen `nordicrent` har collectionen `condition_reports` för utrustningsrapporter (`equipmentId`, `notes`, `checklist`, `damageFlag`, `createdAt`).

De här tre SQL-filerna är **exakt samma** som i `SQL_slutprojekt`. Databasschemat har inte byggts om. API:t anpassar sig i stället till databasen, till exempel blir `daily_price` → `dailyRate`.

**Backend: en enda fil, `server.js`**

All kod låg i en fil: anslutningar, SQL, routes och felhantering. Det fanns inga egna klasser. OOP-delen var ett vanligt objekt i `test.js`. Filen innehöll 7 routes:

| Route                                                                     | Så fungerade den förut                                                                                                                                                                                     |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/equipment`                                                      | JOIN mot kategori och depå. Svarade med databasens kolumner (`daily_price`, `status` = `rented`/`retired` …). Visade även borttagen (retired) utrustning. Inga filter.                                     |
| `POST /api/equipment`                                                     | Tog emot `category_id`, `depot_id`, `daily_price`. Ingen validering. Svarade `{ id, message }`.                                                                                                            |
| `PUT /api/equipment/:id`                                                  | Ändrade bara `name`, `daily_price` och `status`. Svarade `{ message }`.                                                                                                                                    |
| `DELETE /api/equipment/:id`                                               | Satte `status = 'retired'`. Svarade 200 med `{ message }`.                                                                                                                                                 |
| `POST /api/bookings`                                                      | Transaktion med `beginTransaction`/`commit`/`rollback`. En utrustning per bokning (`equipment_id`, `quantity`). Klienten skickade själv `line_price`. Utrustningen fick status `rented`. Alla fel gav 500. |
| `POST /api/reports`                                                       | Sparade dokumentet i MongoDB. Kontrollerade bara att `equipmentId` var ett tal. Svarade `{ message, insertedId }`.                                                                                         |
| `GET /api/reports/equipment/:id` Hämtade rapporterna med MongoDB:s `_id`. |

Felen hade olika format, och den interna texten från databasen (`details: err.message`) skickades till klienten. Det fanns ingen frontend, ingen OpenAPI-dokumentation och inga Postman-filer i projektet.

---

## 2. Det som är nytt i API v2

### Struktur och OOP

- Koden är uppdelad i `server.js` (start), `app.js` (Express) och `src/` med mapparna `routes`, `services`, `repositories`, `validators`, `middleware`, `utils` och `db`.
- Flödet är **route → service → repository**. Klasserna är `EquipmentRepository`, `EquipmentService`, `BookingRepository`, `BookingService`, `LookupRepository`, `ReportRepository`, `ReportService` och `ApiError`.
- Med **dependency injection** i `app.js` skickas poolen in i ett repository och repositoryt in i en service, t.ex. `new BookingService(new BookingRepository(pool))`.

### Från 7 till 15 routes

Nya routes: `GET /api/health`, `GET /api/equipment/:id`, `PATCH /api/equipment/:id`, `GET /api/categories`, `GET /api/depots`, `GET /api/bookings`, `GET /api/bookings/:id` och `PATCH /api/bookings/:id/status`.

### Förbättringar av de gamla routerna

| Route                            | Förut                                                         | Nu                                                                                                                                                                                                                                  |
| -------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/equipment`             | Databasens kolumnnamn, visade retired                         | Uppgiftens JSON (`dailyRate`, `status` = `available`/`unavailable`), retired döljs, filter `status`/`category`/`depot` och `sort` med vitlista                                                                                      |
| `POST /api/equipment`            | ID:n för kategori/depå, ingen validering                      | Namn på kategori/depå, alla fem fält valideras, okända fält stoppas, **201 + Location** + hela objektet                                                                                                                             |
| `PUT /api/equipment/:id`         | Tre fält                                                      | Alla fem fält krävs. Svarar med objektet. **PATCH** finns för enstaka fält                                                                                                                                                          |
| `DELETE /api/equipment/:id`      | Retire, 200 + text                                            | Fortfarande retire (samma regel), men **204 utan body**. 404 om den saknas, **409** om den har en aktiv bokning                                                                                                                     |
| `POST /api/bookings`             | En utrustning, klienten satte pris, satte `rented`, fel = 500 | Lista `items`, servern räknar pris (dagspris × antal × dagar), kontroll av **datumöverlapp** i stället för `rented`, rader låses med `FOR UPDATE`, 400 för ogiltig data, **409** vid dubbelbokning, 201 + Location + hela bokningen |
| `POST /api/reports`              | Nästan ingen validering                                       | `validateReportBody`, utrustningen måste finnas i MySQL (404), svarar med hela rapporten                                                                                                                                            |
| `GET /api/reports/equipment/:id` | `_id`, ingen ID-kontroll                                      | `parseId`, `_id` blir `id`, nyaste först, 404 om utrustningen saknas                                                                                                                                                                |

**Varför bytte vi `rented` mot datumkontroll?** Förut blev utrustningen `rented` för alltid efter en bokning och kunde aldrig bokas igen. Nu kontrolleras i stället om samma utrustning redan är bokad under samma datum.

### Hjälpfunktioner och felhantering

- **Hjälpfunktioner:** `parseId`, `requireJsonBody`, `validateEquipmentBody` (PUT/PATCH), `validateEquipmentQuery`, `validateBookingBody`, `validateStatusBody`, `validateReportBody`, `toApiEquipment`/`toApiBooking`/`toApiReport`, `asyncRoute` och `withTransaction`.
- **Ett gemensamt felformat** `{"error":{"code","message"}}` från `errorHandler`. Ingen SQL-text eller stacktrace skickas till klienten (förut skickades `details: err.message`).
- **Statuskoder:** 400, 404, 409, 413 (body över 16 KB), 415 (fel Content-Type) och 500.
- **Verkliga konflikter (409):** dubbelbokning, otillåtet statusbyte (t.ex. `cancelled` → `confirmed`) och borttagning av bokad utrustning.

### Dokumentation och frontend

- `docs/openapi.yaml` dokumenterar alla 15 routes och visas i **Swagger UI på `/api-docs`**.
- Uppgiftens färdiga frontend ligger i `public/` och hämtas från samma Express-server.
- Postman-filerna är anpassade till egna data. Dessutom finns `README.md`, `.env.example` och `MANUAL_CHECKS.md`.
