# MANUAL_CHECKS – manuell verifiering

| #   | Request                                                           | Förväntat                             | Faktiskt                                  | Kommentar |
| --- | ----------------------------------------------------------------- | ------------------------------------- | ----------------------------------------- | --------- |
| 1   | GET /api/health                                                   | 200 `{"status":"ok"}`                 | 200 `{"status":"ok"}`                     |           |
| 2   | GET /api/equipment                                                | 200, array                            | 200 + array                               |           |
| 3   | GET /api/equipment?status=available&sort=dailyRate                | 200, sorterad array                   | 200, sorterad array                       |           |
| 4   | GET /api/equipment/1                                              | 200, ett objekt                       | 200, ett objekt                           |           |
| 5   | **POST /api/equipment** (Tält / NordicRent City)                  | 201 + `Location: /api/equipment/{id}` | 201 + en equipment skapas med ett nutt id | Nytt id:  |
| 6   | **PUT /api/equipment/{nytt id}** (alla fem fält)                  | 200                                   | 200                                       |           |
| 7   | **PATCH /api/equipment/{nytt id}** `{"dailyRate":229}`            | 200, bara priset ändrat               | 200, bara priset ändrat                   |           |
| 8   | **DELETE /api/equipment/{nytt id}**                               | 204, ingen body                       | 204, ingen body                           |           |
| 9   | GET /api/equipment/{borttaget id}                                 | 404 `EQUIPMENT_NOT_FOUND`             | 404 `EQUIPMENT_NOT_FOUND`                 |           |
| 10  | GET /api/equipment/abc (**ogiltigt ID**)                          | 400 `INVALID_ID`                      | 400 `INVALID_ID`                          |           |
| 11  | POST /api/equipment utan `status`                                 | 400 `VALIDATION_ERROR`                | 400 `VALIDATION_ERROR`                    |           |
| 12  | POST /api/equipment med Content-Type text/plain                   | 415 `UNSUPPORTED_MEDIA_TYPE`          | 415 `UNSUPPORTED_MEDIA_TYPE`              |           |
| 13  | GET /api/equipment?sort=DROP_TABLE                                | 400 `INVALID_QUERY`                   | 400 `INVALID_QUERY`                       |           |
| 14  | POST /api/bookings (utrustning 1, 2026-12-20 – 2026-12-21)        | 201 + Location                        | 201 + Location                            | Nytt id:  |
| 15  | **POST samma bokning igen (dubbelbokning)**                       | **409 `BOOKING_CONFLICT`**            | **409 `BOOKING_CONFLICT`**                |           |
| 16  | PATCH /api/bookings/{id}/status `{"status":"cancelled"}`          | 200                                   | 200                                       |           |
| 17  | PATCH samma bokning `{"status":"confirmed"}`                      | 409 `INVALID_STATUS_CHANGE`           | 409 `INVALID_STATUS_CHANGE`               |           |
| 18  | POST /api/bookings med `"items": []`                              | 400                                   | 400                                       |           |
| 19  | POST /api/reports                                                 | 201                                   | 201                                       |           |
| 20  | GET /api/reports/equipment/1                                      | 200, array                            | 200 + array                               |           |
| 21  | POST /api/reports med `"damageFlag":"yes"`                        | 400                                   | 400                                       |           |
| 22  | GET /api/this-route-does-not-exist                                | 404 `NOT_FOUND`                       | 404 `NOT_FOUND`                           |           |
| 23  | **Swagger UI** /api-docs → GET /api/health → Try it out → Execute | 200                                   | 200                                       |           |
| 24  | Frontend http://localhost:3000/ – skapa, ändra, ta bort           | Listan uppdateras                     | Listan uppdateras                         |
