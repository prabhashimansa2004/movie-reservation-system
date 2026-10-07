# Movie Reservation System — repair and viva guide

The existing React/TanStack frontend, Spring Boot JDBC backend, SQL Server database design and UI have been retained. Application writes now use backend endpoints rather than browser storage or fabricated success responses. This is a repaired source project, **not a claim of completed live integration testing**: see the verification results below.

## 1. What was wrong

There were several independent problems, not just the review screen:

- Browser storage held authentication/demo identity, recommendation signals and playback position. An alternate demo UI accepted failed login requests and manufactured a user.
- The main React context initialized business records from sample arrays. Some actions changed only React state; other actions ignored HTTP failures and still showed success. Those changes never necessarily reached SQL Server.
- Reservations used assumed user/seat IDs instead of the signed-in customer's identity and the actual database seat IDs. Payment and booking workflows were not reliably connected.
- Some API contracts, payment column names and SQL dialects disagreed with the SQL Server schema. Missing endpoints left profiles, reviews, playlists, history and support dependent on client state.
- Database startup executed a destructive reset script on every restart and tolerated errors. Even genuinely saved records could disappear after restarting the backend.
- Duplicate `.jsx` and `.tsx` component names could select the old demo implementation. Unused demo screens obscured which frontend was actually running.

`localStorage.setItem(...)` writes only to that browser's origin. React `setState(...)` changes memory. Neither invokes a controller nor executes an SQL INSERT. Persistence requires a successful request and a database write. Refreshing from a new GET is now the normal way the frontend obtains authoritative records.

## 2. Architecture actually present

| Part | Existing implementation |
|---|---|
| Frontend | React 19, TypeScript/JavaScript, TanStack Start/file routes, Vite 8, Tailwind/shadcn components |
| Frontend state/API | `cinema-connect/src/context/AppContext.tsx`; Axios in `src/services/api.js` |
| Backend | Java 17, Spring Boot 3.2.3, Spring MVC, Spring Security/BCrypt, Spring JDBC |
| Database | Microsoft SQL Server; default database `movie_reservation_db` |
| Database access | `JdbcTemplate`, explicit SQL, repositories and row mapping; **no JPA/Hibernate entity persistence** |
| Authentication | Verified database login creates an HttpOnly server-session cookie; Axios sends credentials |
| Backend configuration | `backend/src/main/resources/application.properties`, `config/DatabaseConfig.java` |
| Database definition | `schema-sqlserver.sql` plus additive `migration-persistence.sql` |

Models/DTOs under `backend/src/main/java/com/moviereservation/modules/` describe auth, bookings, payments, recommendations, scheduling, theatres and streaming. Controllers receive requests; existing services handle reservation/payment/refund rules; repositories execute SQL. Smaller catalog controllers already used `JdbcTemplate` directly, and the repairs retain that pattern. Do not claim that every endpoint has a separate service and repository class.

Reservation flow:

**React form → Axios request → BookingController → BookingService → BookingRepository/JdbcTemplate → SQL Server**

Review flow:

**Review form → Axios request → ReviewController → JdbcTemplate → ratings_reviews**

The HTTP response returns generated IDs/results. The UI then reloads the relevant API data. An acknowledged save followed by a failed refresh is reported as “saved, refresh failed,” avoiding a misleading invitation to submit a duplicate.

## 3. Features inspected and repaired

| Feature | Corrected persistence path and behavior |
|---|---|
| Registration/login/profile | BCrypt database authentication, session identity, profile GET/PUT/DELETE. Failed login cannot become a demo success. |
| Movies | Manager POST/GET/PUT/DELETE through MovieController into `movies`; certificate and average user rating are separate fields. |
| Theatres/halls/seats | Existing theatres are read from SQL. Hall create/update/delete and seat layout edits use real IDs, `screen_halls` and `seats`. Grid resizing requires a new hall to preserve IDs. |
| Showtimes | SQL-backed create/read/update/delete; overlap checks and real `show_seats`; shows with bookings cannot be deleted or rescheduled. |
| Promotions | Create/edit/toggle/delete persist code, discount, dates and active/banner flags; checkout validates through the API and backend pricing rules. |
| Reservations | Session user, actual show/seat IDs, seat availability locking, tickets and payment creation in one transaction. Failures roll back the reservation. |
| Payments/receipts | Receipt data is stored with the payment; staff approve/reject real pending rows. Repeated verification is rejected. Card authorization remains an explicitly labeled university demonstration. |
| Cancellation/refunds | Changes booking status, releases seats, records refund calculation. Cancellation is intentionally not physical deletion of financial records. |
| Reviews/ratings | Database create/read/update/delete, one review per customer/movie, ownership checks and rating validation. Verified-purchase display derives from bookings. |
| Watchlists/playlists | Named playlists and items stored in SQL; original flat signal tables synchronized for recommendations. |
| Playback/history | Actual configured media URL, saved playback seconds, history GET/delete; no fabricated progress timer. |
| Downloads | Backend supplies a configured URL and records the request. A request record does not prove the browser finished downloading. |
| Recommendations | Reads persisted preferences/history/reviews/watchlists; removed fabricated fallback customer activity and arbitrary fallback results. |
| Support | SQL-backed tickets, edits, status, replies and deletion. Static FAQ wording is reference content, not user records. |
| Staff overview | Real SQL aggregates and saved booking data; no fabricated growth figures or pretend live viewer count. |

There is no new theatre-management CRUD screen or independent ticket-edit operation invented by this repair. Tickets are produced by reservations. Booking changes are cancellation plus a new reservation, rather than arbitrary PUT edits to paid tickets.

## 4. Database and relationships

The ZIP contained SQL creation/seed scripts, **not an actual SQL Server database backup**. A new database can be recreated without an external dump. An external dump is needed only if you want to recover records from an existing database that were not included in the upload. Old browser-only records are not automatically imported; enter them through the repaired UI after checking them.

The existing keys/relationships are retained: users → profiles/preferences/bookings/reviews/history; theatres → halls → seats; movies + halls → shows; shows + seats → show_seats; bookings → tickets/payments/refunds. SQL Server `IDENTITY` generates primary keys. Foreign keys protect references. Reviews retain the existing unique customer/movie constraint.

The additive migration adds only fields and tables required by existing UI features: profile city, review title/update time, seat status, promotion banner, movie director/cast, receipt capacity, `playlists`/`playlist_items` and `support_tickets`/`support_replies`. It preserves existing records. Fresh initialization runs only when `dbo.users` is absent; migration errors stop startup rather than being silently ignored. A partially created or independently modified database must be inspected before retrying initialization—do not drop it to hide an error.

The historical `schema.sql`, `data.sql`, MySQL/H2 dependencies and MySQL profile comments are retained as legacy material. They are not the configured initialization path. Do not manually run the old scripts against the repaired database.

## 5. Exact local setup (Windows)

Install JDK 17, Node.js 22.12 or newer compatible with Vite 8, Python 3 if using the optional smoke script, SQL Server Express/Developer, and SSMS. A Maven distribution is already supplied under `backend/.maven`; its dependencies still need Internet access on the first run. Frontend dependency binaries are platform-specific, so the corrected ZIP deliberately excludes the original `node_modules` and stale compiled output.

### SQL Server

1. Start your SQL Server service. In SQL Server Configuration Manager enable TCP/IP for your instance and configure the intended TCP port (the default project URL uses 1433). Restart the service after changing TCP settings.
2. Enable SQL Server authentication if using a SQL login. Use your own enabled login/password; the original hard-coded password has been removed. The login needs permission to create/alter tables in the project database for initialization/migration. On a local university setup you may use your configured `sa` account; do not assume it has any particular password.
3. In SSMS, connected as an administrator, run once:

```sql
IF DB_ID(N'movie_reservation_db') IS NULL
    CREATE DATABASE movie_reservation_db;
```

4. Extract the corrected ZIP. Open **Command Prompt** in the extracted `SE Project` folder:

```bat
set "JAVA_HOME=C:\Program Files\Java\jdk-17"
set "DB_USERNAME=sa"
set "DB_PASSWORD=YOUR_ACTUAL_SQL_PASSWORD"
set "DB_URL=jdbc:sqlserver://localhost:1433;databaseName=movie_reservation_db;encrypt=false;trustServerCertificate=true"
run-backend.bat
```

Replace the JDK path and credentials with yours. For a different SQL Server instance/port, change `DB_URL`. The default local connection settings are for a local demo, not Internet deployment. Wait for Spring Boot's startup success on port 8080. The application creates its tables and sample catalog only in a fresh database; it does not reset an existing database.

Equivalent direct backend commands:

```bat
cd backend
mvnw.cmd spring-boot:run
```

Run those in a terminal where the database environment variables are already set. To compile/package on your own computer:

```bat
mvnw.cmd test
mvnw.cmd package
```

### Frontend (second Command Prompt)

From the extracted `SE Project` folder:

```bat
cd cinema-connect
copy .env.example .env
npm.cmd ci
npm.cmd run dev
```

Open `http://localhost:8081`. The API is `http://localhost:8080/api`. Use `localhost` consistently, not a mixture of `localhost` and `127.0.0.1`, because browser cookies/origins differ. If you change the frontend origin, set backend `FRONTEND_ORIGIN` to its exact origin and restart; change `VITE_API_BASE_URL` in frontend `.env` if the API location changes.

`run-frontend.bat` is an alternative launcher that installs dependencies if absent. It now quotes paths containing spaces. Do not reuse the uploaded Windows `node_modules` on Linux or keep old `.output` files.

### Linux/macOS equivalents

```sh
cd 'SE Project/backend'
export DB_USERNAME=sa
export DB_PASSWORD='YOUR_ACTUAL_SQL_PASSWORD'
export DB_URL='jdbc:sqlserver://localhost:1433;databaseName=movie_reservation_db;encrypt=false;trustServerCertificate=true'
sh mvnw spring-boot:run
```

In a second terminal:

```sh
cd 'SE Project/cinema-connect'
cp .env.example .env
npm ci
npm run dev
```

A reachable SQL Server instance is still required; these commands do not install a database server.

### First accounts and manager access

Register your own customer account in the UI, then log in. Do not depend on unknown passwords for original sample accounts. For a local manager demonstration, first register another account normally; in SSMS promote **that exact account**:

```sql
USE movie_reservation_db;
UPDATE users SET role=N'THEATRE_MANAGER'
WHERE email=N'your-manager-email@example.com';
SELECT user_id,email,role FROM users WHERE email=N'your-manager-email@example.com';
```

Log out and sign in again using the manager role so the session reflects the database role. Existing backend roles are CUSTOMER, THEATRE_MANAGER, TICKET_STAFF and OPS_STAFF. The frontend's historical support label is not a separately supported backend login role; existing staff handle support. There is no browser role-switch bypass.

## 6. Verify that records really reach SQL Server

Use a dedicated test database or take a backup before demonstrations involving deletion.

1. Open browser Developer Tools → Network → Fetch/XHR. Create a uniquely named record such as `Viva persistence test`. Observe the POST request, JSON body, HTTP response and generated ID.
2. Run `verification/database-verification.sql` in SSMS after replacing its sample email/title. Confirm the actual row. For halls/shows/promotions also query their tables with the IDs returned by the API.
3. Refresh, log out/in, and open another browser session. A GET must retrieve the record. Empty GET results remain empty; the frontend must not restore sample data.
4. Edit it. Observe PUT/PATCH, then query the same primary key and confirm the changed value.
5. Delete a disposable record. Observe DELETE, query its ID and confirm zero rows. For a reservation, confirm `booking_status='CANCELLED'` and released `show_seats`, because cancellation retains history.
6. Stop and restart the backend. Log in again (sessions are in server memory). Repeat GET and SQL queries: records must remain. Clear browser site storage and repeat. Existing stale browser keys are ignored, not imported.
7. Stop the backend temporarily and try a write: an error should appear; there must be no invented saved record. If a request times out after transmission, query the backend before retrying, since the server may have committed it.
8. With two customers, attempt the same seat: only one reservation may succeed. Cancel/verify/reject receipts and check bookings, payments, tickets and show_seats together. Also test a customer trying to edit another customer's review or playlist (must fail).

Automated local checks:

```bat
cd cinema-connect
npm.cmd run typecheck
npm.cmd run test:persistence
npm.cmd run build
cd ..
python verification\api_smoke.py --run
```

The smoke script uses real HTTP, registers a disposable customer, checks profile/review/playlist/history/support writes, independent login reads, and attempts cleanup. It requires a running backend/database with at least one movie. Optional manager checks:

```bat
set "MANAGER_EMAIL=your-manager-email@example.com"
set "MANAGER_PASSWORD=YOUR_MANAGER_PASSWORD"
python verification\api_smoke.py --run
```

This adds catalog/seat/show/promotion writes, overlap rejection, reservation conflict, receipt approval, repeat-approval rejection and cancellation. It only cleans up records created by the run; any cleanup failure prints its fixture prefix. Use a dedicated test database. The script cannot independently prove disk persistence: compare SQL rows and restart the backend as above. It was syntax-checked here but **not executed against a live backend**.

## 7. Verification completed here and limits

| Check | Result |
|---|---|
| Frontend TypeScript check | Passed after repairs |
| Real AppContext against API double | 16 checks passed, including IDs, failures, CRUD method selection, receipt/promo payload, empty reads and refresh failure after an acknowledged save |
| Java syntax parsing | 93 source files parsed, zero syntax errors; this is not semantic compilation |
| Active source browser-storage search | Zero `localStorage` or `sessionStorage` occurrences |
| Smoke-test Python syntax | Passed; no live run |
| Maven build/test | Blocked: Spring Boot parent/dependencies unavailable locally; Maven Central connection timed out in this environment |
| Vite production build | Blocked: uploaded dependencies contained Windows native binaries; required Linux Rolldown binding unavailable and fallback failed |
| SQL Server endpoint/database/browser end-to-end tests | Not run: no SQL Server instance, and no completed build/runtime here |

Consequently, runtime SQL/driver/build integration still needs the supplied local checks. Static inspection and API-double tests cannot establish that every live CRUD operation succeeds.

Other remaining limitations: real card gateway, real refund transfers, email delivery and licensed movie files were not supplied. Card payment is a labeled demo; receipt storage/approval is real database work, but no bank transfer is performed. Sample bank details are explicitly marked demo. Password reset is disabled unless `DEMO_PASSWORD_RESET=true`, which exposes a local demo OTP instead of sending mail; do not enable this outside a local demo. Configure an actual playable URL in `media_streams` for streaming; original placeholder CDN URLs are rejected. The e-ticket displays a booking reference/print view, not a functioning scanner QR integration. Seat selection does not temporarily hold seats; availability is checked transactionally when confirming. General staff permissions follow the existing broad model; this is not a production security certification.

## 8. Final browser-storage audit

No active application source uses either browser-storage API. Authentication uses the session cookie; unsaved form inputs and visual UI state remain ordinary React state.

Exactly eight original calls remain in **inactive `.txt` reference copies**, retained to make the changes reviewable:

| Reference file | Calls | Original purpose |
|---|---:|---|
| `reference/legacy-ui/App.jsx.txt` | 3 | Read `cv_user`; remove `cv_user` and `cv_token` |
| `reference/legacy-ui/components__Login.jsx.txt` | 3 | Save `cv_user`, `cv_token`, and a fabricated fallback user |
| `reference/legacy-ui/components__StreamPlayer.jsx.txt` | 2 | Read/write `stream_pos_<movieId>` |

They are outside `src`, have `.txt` extensions, and are not imported or executed. The change patch/report also mentions browser storage as documentation, not executable persistence. Dependency/vendor code is excluded from the application-source count. Do not restore the archived files into the runtime source tree.

Remaining constants are enumerations, seat-price policy defaults, FAQ copy, UI styling and deliberately labeled payment-demo settings. Initial sample catalog rows live in the SQL seed and therefore really exist in the database; they are not a frontend fallback. Actual customer bookings, reviews and watch history are not fabricated by the fresh seed.

## 9. Viva concepts to explain

- **CREATE:** POST sends form JSON. The controller validates it; the service/repository executes INSERT. SQL Server assigns an ID, which is returned to the UI.
- **READ:** GET executes SELECT. The returned JSON populates React state. Browser refresh repeats this request instead of reading a fake local database.
- **UPDATE:** PUT/PATCH identifies an existing primary key. SQL UPDATE changes that row; ownership/role checks apply. Reload verifies the stored value.
- **DELETE:** DELETE removes disposable rows subject to foreign keys. Reservation cancellation is a business exception: update status, release seats and keep accounting history.
- **Primary/foreign keys:** A seat label such as A1 is display text. The reservation must send its actual database ID and the correct show's ID.
- **DTO vs model vs table:** Request/response field names are a contract. They can differ from SQL column names only when code maps them correctly.
- **Transaction:** Booking, tickets and payment are one logical operation. A failure must roll back partial changes. Locks prevent two customers from buying one seat.
- **Authentication vs authorization:** Login establishes who the user is; server checks determine which records/actions they may access. A client-supplied user ID is not trusted identity.
- **CORS vs persistence:** CORS permits browser requests from an origin; it does not save data. JDBC performs persistence.
- **Evidence:** A success toast is not evidence. Show the HTTP request, SQL row, changed value, and persistence after backend restart.

See `API-ENDPOINTS.md` for the endpoint inventory, `CHANGED-FILES.md` for every changed source path and `changes.patch` for the reviewable source diff. The original uploaded archive remains available in its prior version; stale build/dependency artifacts are intentionally omitted from this corrected source package.
