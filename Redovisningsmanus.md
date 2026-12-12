# Redovisningsmanus – NordicRent API v2

10 december 2026 · Fatima Kanbar

Manuset följer lärarens tio steg för den muntliga redovisningen. Varje steg säger vad du ska **visa** (fil, rad, flik) och vad du kan **säga**. Säg det med egna ord, du behöver inte läsa ordagrant.

## Förberedelser (10 minuter före)

Allt ska vara startat och öppet innan du börjar, så att demon bara handlar om att klicka och förklara.

- [ ] Tjänsterna **MySQL97** och **MongoDB** körs (Windows → Tjänster).
- [ ] VS Code är öppet med mappen `NordicRent_slut_projectet` och terminalen står i projektmappen.
- [ ] `npm start` är kört och terminalen visar `MySQL: ansluten`.
- [ ] Fyra flikar i webbläsaren: `http://localhost:3000/api/health`, `http://localhost:3000/api/equipment`, `http://localhost:3000/api-docs` och `http://localhost:3000/`.
- [ ] Postman är öppet med collectionen **nordicRent_slut_projekt** och environment **NordicRent Local** vald uppe till höger.
- [ ] Dessa filer ligger öppna som flikar i VS Code: `app.js`, `src/routes/equipment.routes.js`, `src/services/EquipmentService.js`, `src/repositories/EquipmentRepository.js`, `src/services/BookingService.js`, `src/repositories/BookingRepository.js`, `src/middleware/errorHandler.js`, `src/utils/mappers.js`.
- [ ] Kontrollera att utrustning 1 inte redan är bokad **2026-12-20 till 2026-12-21** (GET `/api/bookings`). Är den det, välj två andra lediga datum till steg 6.
- [ ] DevTools är redo i webbläsaren (F12 → fliken Network) till steg 7.

## Steg 1 – Projektets struktur

Börja med helheten: samma databas som i MySQL-kursen, men koden är uppdelad i lager i stället för en enda fil.

**Visa**

- VS Code → Explorer: fäll ut `src` så att alla mappar syns (`db`, `routes`, `services`, `repositories`, `validators`, `middleware`, `utils`).
- `README.md`, avsnitt 2 "Arkitektur: route → service → repository".

**Säg**

> Mitt projekt är NordicRent, ett REST API för att hyra ut friluftsutrustning. Jag har byggt vidare på mitt projekt från MySQL-kursen. Databasen är densamma, men förut låg all kod i en fil, server.js, med sju routes. Nu finns det femton routes och koden är uppdelad i lager.

> server.js startar servern och kontrollerar först att MySQL svarar. app.js bygger Express-appen och kopplar ihop alla delar.

> Routes tar emot HTTP-anropet. De läser req.params, req.query och req.body och väljer statuskod. Services innehåller reglerna, till exempel att samma utrustning inte får dubbelbokas. Repositories pratar med databasen med SQL och MongoDB. Det finns ingen SQL i routes och ingen res.status i repositories.

> Validators kontrollerar data från klienten innan något sparas. Middleware innehåller felhanteringen och utils små hjälpfunktioner som parseId.

## Steg 2 – Starta servern, health och Swagger UI

Visa att servern går, att API:t svarar med JSON och att dokumentationen finns på `/api-docs`.

**Visa**

1. Terminalen i VS Code: raderna `MySQL: ansluten`, `NordicRent API: http://localhost:3000` och `Swagger UI: http://localhost:3000/api-docs`.
2. `server.js` rad 23 (`await pool.query("SELECT 1")`) och rad 27 (`app.listen`).
3. Fliken `http://localhost:3000/api/health` → `{"status":"ok","service":"NordicRent API v2"}`.
4. Fliken `http://localhost:3000/api/equipment` → en JSON-array med 8 utrustningar.
5. Fliken `http://localhost:3000/api-docs` → scrolla så att alla 15 routes syns i grupperna Health, Equipment, Lookups, Bookings och Reports.
6. I Swagger: öppna **GET /api/health** → **Try it out** → **Execute** → visa `Code 200` och svaret.
7. `app.js` rad 72–74: Swagger läser `docs/openapi.yaml`.

**Säg**

> Jag startar med npm start. server.js testar först MySQL med SELECT 1. Om databasen inte svarar startar servern inte, utan skriver ett tydligt fel i terminalen. Porten kommer från PORT i .env, annars 3000.

> Health visar att API:t svarar. GET /api/equipment returnerar alltid en array, eftersom frontend förväntar sig en lista.

> Swagger UI visar min OpenAPI-fil, docs/openapi.yaml. Där finns alla 15 routes med parametrar, request body, lyckade svar och felsvar. Filen beskriver bara API:t – koden finns i src. Här kör jag GET /api/health direkt i Swagger och får 200.

## Steg 3 – API-kontraktet för utrustning

Poängen: databasen har egna namn, men API:t svarar alltid med det format som uppgiften och frontend kräver.

**Visa**

1. Webbläsaren: `http://localhost:3000/api/equipment/1` → `{"id":1,"name":"Tält 2p Tunnel","category":"Tält","depot":"NordicRent City","dailyRate":150,"status":"available"}`.
2. `database/setup.sql`, tabellen `equipment`: kolumnerna `daily_price`, `category_id`, `depot_id` och `status ENUM('available','rented','maintenance','retired')`.
3. `src/utils/mappers.js` rad 20–29 (`toApiEquipment`) och rad 32 (`toDbStatus`).
4. Webbläsaren: `http://localhost:3000/api/equipment?status=available&sort=-dailyRate` → dyraste först.
5. `src/repositories/EquipmentRepository.js` rad 21 (`ORDER_BY`, vitlistan) och rad 35 (`findAll` med `?`-parametrar).
6. Webbläsaren: `http://localhost:3000/api/equipment?sort=DROP_TABLE` → 400 `INVALID_QUERY`.

**Säg**

> I MySQL heter priset daily_price och är DECIMAL, men i API:t heter det dailyRate och är ett tal. Kategori och depå sparas som id i databasen, men API:t visar namnen, som jag hämtar med JOIN.

> Omvandlingen görs i toApiEquipment i mappers.js. mysql2 ger DECIMAL som text, därför använder jag Number(). Databasen har fyra statusvärden, men API:t ska bara visa available eller unavailable. Därför blir rented och maintenance unavailable. Retired betyder borttagen och visas aldrig.

> Jag ändrade inte databasen för att passa API:t. Jag gjorde en adapter i koden i stället.

> Listan kan filtreras på status, category och depot och sorteras. Sorteringen går via en vitlista, ORDER_BY. Klientens text hamnar aldrig direkt i SQL, så sort=DROP_TABLE ger bara 400. Alla andra värden skickas som ?-parametrar, vilket skyddar mot SQL-injektion.

## Steg 4 – Skapa utrustning i Postman (201 + Location)

Visa en lyckad POST: statuskod 201, headern `Location` och det nya id:t som servern har bestämt.

**Visa**

1. Postman → mappen **02 Equipment** → **POST create equipment**.
2. Fliken **Body** (raw → JSON): `name`, `category: "Tält"`, `depot: "NordicRent City"`, `dailyRate`, `status`. Inget `id`.
3. **Send** → visa `201 Created`, svaret med det nya `id` och fliken **Headers** i svaret: `Location: /api/equipment/<nytt id>`.
4. Kopiera id:t till variabeln `newEquipmentId` (ögonikonen vid environment → Edit).
5. **GET newly created equipment** → 200 med samma objekt.
6. `src/routes/equipment.routes.js` rad 42–51: `requireJsonBody` → `validateEquipmentBody` → `service.create` → `res.location(...)` → `res.status(201)`.
7. `src/validators/equipment.js` rad 33 (`validateEquipmentBody`), rad 43 (okända fält) och rad 53 (alla fält krävs vid POST/PUT).
8. Postman → mappen **05 Errors** → **POST equipment unknown field -> 400** och **POST wrong Content-Type -> 415**.
9. Samma mapp → **TEST POST equipment unknown depot (Malmö) -> 400**: felmeddelandet listar depåerna som finns, `NordicRent City, NordicRent Fjäll`.

**Säg**

> Klienten skickar fem fält men inget id. Id:t bestäms av MySQL med AUTO_INCREMENT.

> Routen kontrollerar först att Content-Type är application/json, annars 415. Sedan validerar validateEquipmentBody bodyn: alla fem fält måste finnas, okända fält stoppas, namnet måste ha minst 2 tecken och dailyRate måste vara större än 0. Felaktig data ger 400 innan något når databasen.

> Servicen gör om kategorins och depåns namn till id. Finns kategorin eller depån inte blir det 400, och felmeddelandet visar vilka namn som finns. Sedan sparar repositoryt raden.

> Svaret är 201 Created. Headern Location berättar var den nya resursen finns, och bodyn innehåller hela objektet med sitt nya id.

## Steg 5 – PUT, PATCH och DELETE

PUT ersätter alla fem fält, PATCH ändrar bara det som skickas. Avsluta med DELETE på samma utrustning.

**Visa**

1. Postman → **PUT replace newly created equipment** (alla fem fält) → `200` med nya värden.
2. **PATCH update new equipment dailyRate** med bara `{"dailyRate": 229}` → `200`. Peka på att `name`, `category`, `depot` och `status` är oförändrade.
3. Felen: **PUT equipment incomplete body -> 400** (`Missing field(s): ...`) och **PATCH equipment empty body -> 400**.
4. `src/routes/equipment.routes.js` rad 54 (PUT, `partial: false`) och rad 66 (PATCH, `partial: true`).
5. `src/services/EquipmentService.js` rad 54–59 (`patch`): `const merged = { ...current, ...changes }`.
6. **DELETE newly created equipment** → `204 No Content`, ingen body. Kör sedan **GET newly created equipment** igen → `404 EQUIPMENT_NOT_FOUND`.
7. `src/services/EquipmentService.js` rad 63 (`remove`) och `src/repositories/EquipmentRepository.js` (`retire`: `UPDATE equipment SET status = 'retired'`).

**Säg**

> PUT betyder ersätt hela resursen, så alla fem fält krävs. PATCH betyder ändra en del, så det räcker med ett fält. Samma valideringsfunktion används för båda, men med partial false för PUT och partial true för PATCH.

> Vid PATCH hämtar servicen först nuvarande värden och lägger ändringarna ovanpå med spread-operatorn. Fält som inte skickas behålls.

> DELETE svarar 204 utan body. Jag raderar inte raden på riktigt, utan sätter status retired. Det kallas retire. Bokningshistoriken finns kvar, eftersom booking_lines pekar på utrustningen med en främmande nyckel. Men utrustningen visas aldrig mer i API:t, så GET ger 404.

## Steg 6 – Verklig konflikt (409) och transaktion

Dubbelbokning är den verkliga konflikten: samma utrustning kan inte hyras ut två gånger samma datum. Kör anropen i den här ordningen.

**Visa**

1. Postman → **03 Bookings** → **POST booking with line items** (utrustning 1, 2026-12-20 till 2026-12-21) → `201 Created` + `Location: /api/bookings/<id>`. Kopiera id:t till `newBookingId`.
2. **GET booking list** → räkna antalet bokningar.
3. **06 Conflicts** → **POST overlapping booking -> 409** (samma utrustning, samma datum) → `409` med `BOOKING_CONFLICT`.
4. **GET booking list** igen → samma antal bokningar som i punkt 2. Ingen halvfärdig bokning sparades.
5. `src/services/BookingService.js` rad 63 (`create`): gå igenom kommentarerna Steg 1–6 och visa rad 91 (`BOOKING_CONFLICT`).
6. `src/repositories/BookingRepository.js` rad 23–37 (`withTransaction`): `beginTransaction`, `commit`, `rollback` och `release` i `finally`.
7. Samma fil rad 75–77 (`lockEquipment` med `FOR UPDATE`) och rad 90 (`hasOverlap`).
8. **03 Bookings** → **PATCH cancel created booking** → `200`, status `cancelled`.
9. **06 Conflicts** → **PATCH cancelled booking to confirmed -> 409** → `INVALID_STATUS_CHANGE`. Visa `ALLOWED_STATUS_CHANGES` i `BookingService.js` rad 20.

**Säg**

> En bokning sparas i två tabeller, bookings och booking_lines. Därför sker allt i en transaktion. Går allt bra blir det COMMIT. Kastas ett fel blir det ROLLBACK, och då sparas ingenting. Anslutningen lämnas alltid tillbaka till poolen i finally.

> Först låser jag utrustningsraden med SELECT ... FOR UPDATE. Försöker två personer boka samma utrustning samtidigt får den andra vänta tills den första är klar. Sedan kontrollerar jag att kunden finns och att ingen aktiv bokning överlappar datumen. Två perioder överlappar om den gamla starten är före den nya slutdagen och det gamla slutet är efter den nya starten.

> Överlappar datumen kastar servicen ett ApiError med 409. Transaktionen rullas tillbaka, och listan visar att ingen ny bokning sparades.

> Servern bestämmer id, status confirmed och pris: dagspris gånger antal gånger antal dagar. Förut i MySQL-kursen skickade klienten själv priset, och utrustningen blev rented för alltid.

> Statusbyten har regler. Pending kan bli confirmed eller cancelled, och confirmed kan bli cancelled eller completed. En avbokad bokning kan inte bli bekräftad igen, så det ger också 409.

## Steg 7 – Frontend och DevTools → Network

Visa att den färdiga frontenden pratar med ditt API via `fetch`, och att samma anrop syns i DevTools.

**Visa**

1. Fliken `http://localhost:3000/` → uppe till höger står **API connected**, och tabellen visar utrustningen.
2. Öppna DevTools (F12) → fliken **Network** → klicka **Refresh** i sidan. Klicka på anropet `equipment`: metod `GET`, status `200`, fliken **Response** visar JSON-arrayen.
3. Klicka **Edit** på en rad, ändra **daily rate** och klicka **Save changes**.
4. I Network: klicka på det nya anropet `PUT /api/equipment/<id>` → status `200`. Visa **Payload** (JSON som skickades) och **Response** (det uppdaterade objektet). Direkt efter kommer en ny `GET`.
5. Visa ett fel: klicka **Edit** igen, skriv en kategori som inte finns, t.ex. `Båtar`, och spara → formuläret visar felmeddelandet. I Network står `400` med `UNKNOWN_CATEGORY`.
6. `public/app.js` rad 16–35 (`request`, med `fetch` och `response.ok`) och rad 140 (`PUT` eller `POST`).
7. Ändra tillbaka priset efteråt, så att testdatan stämmer.

**Säg**

> Frontenden är given i uppgiften och jag har inte ändrat den. Den använder fetch mot samma adresser som jag testade i Postman. När jag sparar skickar den PUT med JSON-body, och här i Network ser jag metod, statuskod, request och response.

> fetch ger inget fel för 400 eller 404, så frontenden kontrollerar response.ok. Felmeddelandet kommer från mitt API:s felformat, error.message.

> Frontenden kontrollerar också formuläret, men det är bara för användarens skull. Backend måste alltid validera själv, eftersom vem som helst kan skicka anrop direkt med Postman.

> Frontenden och API:t körs från samma server, port 3000, via express.static. Därför behövs ingen CORS.

## Steg 8 – Koden: async/await, hjälpfunktion och central felhantering

Följ ett anrop genom koden, från route till databas, och visa vart felet tar vägen.

**Visa**

1. `src/routes/equipment.routes.js` rad 32 (GET `/:id`): `asyncRoute(async (req, res) => { ... await service.getById(id) ... })`.
2. `src/services/EquipmentService.js` rad 30 (`getById`): `await this.repository.findById(id)`. Om raden saknas: `throw new ApiError(404, "EQUIPMENT_NOT_FOUND", ...)`.
3. Hjälpfunktion: `src/utils/parseId.js` rad 14. Den godkänner bara heltal från 1 till 4294967295, annars blir det 400.
4. `src/middleware/asyncRoute.js` rad 10–17: `.catch(next)` skickar felet vidare.
5. `src/middleware/errorHandler.js` rad 20–47: fyra parametrar `(err, req, res, next)`, gör om felet till `{"error":{"code","message"}}`.
6. `app.js` rad 80–81: `notFoundHandler` och `errorHandler` registreras sist.
7. `app.js` rad 53–58: dependency injection, alltså `new EquipmentRepository(pool)` som skickas in i `new EquipmentService(...)`.
8. Kör snabbt i webbläsaren: `/api/equipment/abc` → 400 och `/api/equipment/4294967295` → 404.

**Säg**

> Databasanrop tar tid, därför använder jag async och await. await väntar på svaret från MySQL utan att stoppa hela servern, så andra anrop kan hanteras under tiden.

> parseId är en hjälpfunktion som alla routes med :id använder. Text som abc, noll eller negativa tal stoppas med 400 innan något SQL körs.

> När servicen inte hittar utrustningen kastar den ett ApiError med 404. Routen behöver inte ha try/catch, eftersom asyncRoute fångar felet och skickar det med next till errorHandler.

> errorHandler är det enda stället som skriver felsvar. Mina egna fel får sin status och kod. Trasig JSON blir 400 och för stor body 413. Allt annat blir 500 med ett allmänt meddelande. Detaljerna skrivs bara i terminalen, så klienten ser aldrig SQL eller stacktrace. Förut i MySQL-kursen skickade jag err.message till klienten.

> Klasserna får sina beroenden genom konstruktorn. Det kallas dependency injection. All ihopkoppling sker på ett ställe, i app.js, och varje klass har bara ett ansvar.

## Steg 9 – Postman Collection och Environment utan hemligheter

Visa de exporterade JSON-filerna och att inget lösenord finns i dem eller i det du lämnar in.

**Visa**

1. Postman → collectionen **nordicRent_slut_projekt**: mapparna 01–06 (Health & lookups, Equipment, Bookings, Reports, Errors, Conflicts).
2. Postman → **Environments** → **NordicRent Local**: variablerna `baseUrl`, `equipmentId`, `newEquipmentId`, `bookingId`, `newBookingId`, `customerId`, `missingId`.
3. Visa hur du exporterade: de tre prickarna vid collectionen → **Export** → **Collection v2.1**, och de tre prickarna vid environment → **Export**. Filerna sparas i mappen `postman/`.
4. VS Code: `postman/NordicRent_Local.postman_environment.json` – bara adress och id-nummer, inget lösenord.
5. VS Code: `.env.example` (`DB_PASSWORD=CHANGE_ME`) och `.gitignore` (raden `.env`).
6. `MANUAL_CHECKS.md`: kolumnen **Faktiskt** som du har fyllt i med dina egna resultat.

**Säg**

> Jag har importerat Postman-filerna från uppgiften, anpassat dem till min databas och exporterat dem igen. Till exempel bytte jag kategorin Camping mot Tält och depån mot NordicRent City, eftersom det är de namnen som finns i min databas.

> I Environment finns bara baseUrl och id-nummer. Lösenordet till MySQL finns bara i .env, och .env står i .gitignore. Därför följer den aldrig med till GitHub eller i zip-filen. Den som laddar ner projektet kopierar .env.example till .env och skriver sitt eget lösenord.

> I MANUAL_CHECKS.md har jag skrivit vad jag faktiskt fick för varje anrop, inte bara vad jag förväntade mig.

## Steg 10 – En begränsning och hur den kan förbättras

Välj en begränsning och förklara den kort. Statusmappningen är bäst att välja, eftersom den hör till just ditt projekt.

**Visa**

- `src/utils/mappers.js` rad 20–32 (`toApiEquipment` och `toDbStatus`).

**Säg (huvudsvar)**

> En begränsning är statusen. Databasen har fyra värden: available, rented, maintenance och retired. API:t har bara två, available och unavailable. När klienten skickar unavailable sparar jag det som maintenance. Därför kan API:t inte visa om utrustningen är uthyrd eller på service.

> Jag skulle förbättra det med en ny version av API:t, eller ett extra fält som reason med värdena rented eller maintenance. Statusen kan också räknas fram från bokningarna: har utrustningen en aktiv bokning i dag är den uthyrd.

**Andra begränsningar, om läraren frågar efter fler**

| Begränsning | Förbättring |
| --- | --- |
| Ingen inloggning. Alla kan skapa, ändra och ta bort. | Inloggning med JWT och roller, t.ex. admin och kund. |
| Testerna görs för hand i Postman. | Automatiska tester med Jest och Supertest som körs vid varje ändring. |
| Listorna har ingen sidindelning. Med tusentals rader blir svaret stort. | `?page=` och `?limit=` med `LIMIT` och `OFFSET` i SQL. |
| Rapporterna i MongoDB är kopplade till MySQL bara med `equipmentId`. Det finns ingen främmande nyckel mellan databaserna. | Servicen kontrollerar redan att utrustningen finns. Rapporter till borttagen utrustning kan städas bort i ett schemalagt jobb. |

## Troliga frågor från läraren

Korta svar att säga med egna ord. Kolumnen Visa säger var i projektet svaret syns.

| Fråga | Svar | Visa |
| --- | --- | --- |
| Vad är skillnaden mellan 400, 404 och 409? | 400 betyder att klienten skickat fel data. 404 betyder att resursen inte finns. 409 betyder att datan är rätt men krockar med det som redan finns, t.ex. en dubbelbokning. | `README.md`, avsnittet om statuskoder |
| Varför 201 och Location vid POST? | 201 betyder att något skapades. Location berättar adressen till den nya resursen. | `equipment.routes.js` rad 48 |
| Varför 204 vid DELETE? | Borttagningen lyckades och det finns inget att skicka tillbaka, så svaret har ingen body. | `equipment.routes.js` rad 78 |
| Hur skyddar du mot SQL-injektion? | Alla värden skickas som `?`-parametrar. Sorteringen går via vitlistan `ORDER_BY`, så klientens text hamnar aldrig direkt i SQL. | `EquipmentRepository.js` rad 21 |
| Varför en transaktion vid bokning? | En bokning skrivs till två tabeller. Antingen sparas allt (COMMIT) eller ingenting (ROLLBACK). | `BookingRepository.js` rad 23 |
| Vad händer om två bokar samtidigt? | `SELECT ... FOR UPDATE` låser utrustningsraden. Den andra får vänta, ser sedan den första bokningen och får 409. | `BookingRepository.js` rad 75 |
| Hur räknas priset? | På servern: dagspris × antal × antal dagar. Antal dagar är slutdatum minus startdatum, minst 1. Klienten kan inte skicka eget pris. | `BookingService.js` rad 28 och 107 |
| Varför raderas inte raden vid DELETE? | Gamla bokningar pekar på utrustningen. Med status retired finns historiken kvar, men utrustningen syns inte i API:t. | `EquipmentService.js` rad 63 |
| Varför MongoDB för rapporter? | En rapport är ett dokument med fritext och en checklista som kan variera. MySQL passar för utrustning och bokningar, som har relationer och behöver transaktioner. | `src/repositories/ReportRepository.js` |
| Vad händer om MongoDB inte körs? | Resten av API:t fungerar. Rapportanropen svarar 500 efter ungefär 3 sekunder, och felet skrivs i terminalen. | `src/db/mongo.js` |
| Vad är middleware? | En funktion som Express kör mellan anropet och svaret, t.ex. `express.json`, `asyncRoute` och `errorHandler`. | `app.js` rad 50 och 80–81 |
| Vad är dependency injection? | Klassen skapar inte sina beroenden själv, utan får dem i konstruktorn. Allt kopplas ihop i `app.js`. | `app.js` rad 53–58 |
| Vad betyder 415 och 413? | 415 betyder att Content-Type inte är `application/json`. 413 betyder att bodyn är större än 16 KB. | `requireJsonBody.js`, `app.js` rad 50 |
| Varför stoppas okända fält? | Då märks stavfel som `dailyrate` direkt, och klienten kan inte skicka fält som `id` eller pris. | `validators/equipment.js` rad 43 |
| Stämmer OpenAPI-filen med koden? | Ja. Alla 15 routes finns med, och jag har testat varje anrop i Postman och jämfört statuskoderna. | `docs/openapi.yaml`, `MANUAL_CHECKS.md` |
| Vad är skillnaden mot ditt gamla projekt? | Allt låg förut i en fil med sju routes. Klienten skickade själv pris, alla fel blev 500 och felmeddelanden från databasen visades för klienten. | `STARTING_POINT.md` |

## Om något går fel under demon

Håll dig lugn och säg vad du ser. Att läsa felet och rätta det visar också att du förstår API:t.

| Det händer | Gör så här |
| --- | --- |
| Terminalen visar `Kunde inte starta` med `ECONNREFUSED` | MySQL körs inte. Windows → Tjänster → **MySQL97** → Starta. Kör sedan `npm start` igen. |
| Terminalen visar `Access denied for user` | Fel lösenord i `.env`. Jämför `DB_PASSWORD` med lösenordet i `database/setup.sql` rad 92. |
| Terminalen visar `caching_sha2_password ... allowPublicKeyRetrieval` | Kontrollera att `allowPublicKeyRetrieval: true` finns i `src/db/mysql.js`. Felet kommer efter en omstart av MySQL. |
| Terminalen visar `EADDRINUSE` och port 3000 | En annan server körs redan. Stäng den andra terminalen (Ctrl+C) och kör `npm start` igen. |
| Frontenden visar **API unavailable** | Servern körs inte. Starta den och klicka **Refresh**. |
| Första bokningen i steg 6 ger 409 direkt | Datumen är redan bokade från en tidigare repetition. Ändra till andra datum, t.ex. `2027-01-10` till `2027-01-11`, i både **POST booking with line items** och **POST overlapping booking -> 409**. Säg att 409 just visar att konfliktkontrollen fungerar. |
| POST utrustning ger 400 `UNKNOWN_CATEGORY` eller `UNKNOWN_DEPOT` | Kategorin eller depån måste finnas i databasen. Felmeddelandet visar de namn som finns, t.ex. `Tält` och `NordicRent City`. |
| Anrop med `{{newEquipmentId}}` ger 400 eller 404 | Id:t har inte kopierats till environment. Skriv in id:t från POST-svaret i `newEquipmentId` och spara. |
| Rapportanropen svarar 500 | MongoDB körs inte. Windows → Tjänster → **MongoDB** → Starta och försök igen. |
| Swagger UI är tomt | Ladda om `http://localhost:3000/api-docs` och kontrollera att servern körs. |
| Testdatan är förändrad efter repetitionen | Kör `database/setup.sql` och sedan `database/seed.sql` i MySQL Workbench. setup.sql tar bort och skapar databasen på nytt. Rapporterna i MongoDB påverkas inte. |
