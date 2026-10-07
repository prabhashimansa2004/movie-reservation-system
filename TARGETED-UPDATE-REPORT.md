# Movie Reservation System — targeted update report

## Result and verification status

The five requested features have been implemented in the supplied project. The existing framework, layout, authentication, JDBC approach and database technology have been retained. Existing launcher files and connection settings, including your supplied local password setting, were left unchanged. Keep the ZIP private because it retains those settings.

**Passed here:** TypeScript type checking; 17 existing frontend API-boundary checks; 21 targeted component checks; 14 standalone Java URL/payment-model checks; syntax parsing of all 98 backend main/test Java files.

**Not verified here:** full Spring/Maven compilation, JUnit execution, production Vite build, migrations on a real SQL Server, browser operation, external media playback, and complete live CRUD/regression flows. Maven dependency retrieval was blocked by DNS/network restrictions; the supplied frontend dependencies lack the Linux Vite/Rolldown native package. There is no SQL Server running in this environment, and your computer's `localhost` cannot be reached from here. A password alone does not provide a network connection to your computer.

The included automated SQL Server test is ready for local execution against a separate test database. These limits mean the project still needs the local verification below before you present it as fully tested.

## 1. What existed before changes

| Feature | Existing implementation and gap |
|---|---|
| Scheduled shows | `shows` stores movie/hall IDs, start/end timestamps, price multiplier and status. `ShowtimeController` already had PUT plus overlap/bookings guards. `saveShowtime` already supported PUT. The scheduling page had no Edit action. |
| Halls | `screen_halls` and `seats` already existed. The controller/context supported PUT, but the page only exposed creation, deletion and seat painting. All grid resizing was previously rejected. |
| Movie images/trailers | `poster_url`, `backdrop_url`, `trailer_url` already existed in the SQL table and create/update/read API. The staff form omitted media inputs. Shared poster cards rendered placeholder artwork. The recommendation trailer modal used one fixed sample video. |
| Support tickets | `support_tickets.created_at` already used SQL Server's timestamp default. An existing PUT updated subject/message without a time restriction. The customer page exposed neither Edit nor Delete. |
| Streaming/payments | Playback and download endpoints required login but no purchase. Payments used `payments`, tied to cinema bookings. Card approval was explicitly a university demo; bank slips required staff review. No customer/movie streaming purchase relation existed. |

There are no JPA entities for these catalogue/support controllers: they use maps and `JdbcTemplate` directly. Payment/streaming already use service and repository interfaces. The changes follow those existing patterns. No artificial service/repository layers were added to otherwise direct-JDBC modules.

## 2. Database changes

`DatabaseConfig` now runs `migration-targeted-features.sql` after the existing migration. It is intended to be repeatable and contains no table drops or data deletion.

| Change | Purpose |
|---|---|
| `movies.streaming_price DECIMAL(10,2) NULL` | Staff-controlled price. NULL preserves older movies without inventing a price; purchase is unavailable until configured. |
| `streaming_purchases` | One row per customer/movie, with identity ID, creation timestamp, foreign keys and a unique `(user_id,movie_id)` constraint. |
| `payments.streaming_purchase_id` | Links existing payment records to a streaming purchase. Existing payment method, amount, status, receipt, transaction reference and staff verification columns are reused. |
| `payments.booking_id` made nullable | A streaming payment does not require a fabricated cinema booking. Existing booking IDs and records remain intact. |
| `ck_payment_target` | Each payment must reference exactly one booking or one streaming purchase. |
| `shows.price_multiplier` precision widened to `DECIMAL(12,6)` | Reduces price rounding when saving a requested base ticket price and recalculating seat tiers. |

No poster/trailer columns or ticket timestamp columns were needed. No passwords, user roles, bookings, reviews or existing records are reset by this migration. New purchase foreign keys protect purchase records from accidental deletion of their customer/movie; deletion of a referenced customer/movie may therefore be rejected until its linked records are handled.

The ZIP supplies SQL schema/migration scripts, not a copy of your live SQL Server database. Back up your existing database before first use. Start the backend to apply the migration automatically; do not execute the original full schema script on an existing database. After this migration, use the updated frontend and backend together.

## 3. Scheduled-show editing

The pencil action loads the selected show's existing ID, movie, hall, date, start/end times and base ticket price into the current scheduling form. Save dispatches `PUT /api/showtimes/{id}` and reloads server data.

The frontend excludes the show itself from its overlap warning. The backend validates the slot, checks the selected hall is active, and performs its overlapping-time query under a serializable transaction. It locks the show being edited and rejects updates when bookings already reference it. The show ID is preserved. For an unbooked show it rebuilds show-seat availability/prices from the selected hall and removes obsolete temporary locks. Booked tickets are not moved or repriced.

End time initially reflects the stored value. Changing movie/start time recalculates the existing runtime plus 15-minute cleaning buffer; staff can adjust end time. This retains the existing same-day scheduling model: end time must be after start time on the selected date. Overnight scheduling was not added. Seat categories retain their relative pricing; the form's base price is the lowest seat price, not a flat price for every tier.

## 4. Hall editing

The hall pencil action preloads the existing form and ID. Name and screen type can be updated with existing shows attached. Changing theatre or capacity is rejected if the hall has any scheduled-show records.

When a hall has no shows, rows/columns may change within 1–26 rows and 1–40 columns. Capacity is derived from rows × columns. Seats that remain in the grid retain their IDs, categories, status and price. Only removed grid positions are deleted and new positions inserted. The hall ID stays unchanged. The transaction and foreign keys protect existing relationships; there is no independent capacity value that can contradict the seat grid.

## 5. Movie poster and trailer handling

The existing Add/Edit movie dialog now exposes poster-image URL and trailer URL. Saving uses the existing movie POST/PUT endpoints and columns. URLs are optional; backend validation allows only well-formed HTTP/HTTPS URLs, up to the existing 500-character column limit, without embedded credentials. The frontend also validates and filters unsafe legacy values.

`MoviePoster` now renders the saved image and falls back to the original artwork when the URL is absent or loading fails. Recommendation cards also use saved media URLs. The details page offers **Watch trailer**, opening the saved external page with `noopener noreferrer`. The recommendation trailer modal now uses that movie's saved trailer instead of the fixed sample video. External links support YouTube/Vimeo/other video pages without unsafe iframe HTML or platform-specific embedding requirements.

URL validation verifies syntax and scheme, not the provider's live availability or whether its response really contains video/image data. Actual playback, expired URLs, provider restrictions and artwork loading require a browser check. There is no new file-upload/storage service.

## 6. Thirty-minute support-ticket rule

The customer can edit their own subject, message, category and priority. The backend looks up the stored owner and rejects another customer's update. The update SQL itself includes:

```sql
created_at <= CURRENT_TIMESTAMP
AND DATEADD(minute,30,created_at) > CURRENT_TIMESTAMP
```

Thus editing is allowed before 30 minutes have elapsed, and is rejected at or after the deadline with HTTP 403. Creation time is never accepted from the update request or reset on editing. A NULL or future creation timestamp does not become indefinitely editable. Staff status changes still use the existing separate PATCH endpoint.

GET returns the remaining editing milliseconds calculated by SQL Server. The UI converts that remaining duration into a countdown and disables Edit as it expires. This is display behavior; the SQL predicate is the authority, including when the form was opened before the deadline but submitted afterwards. Delete has no 30-minute condition, and existing ownership checking remains in force.

## 7. Streaming purchase and download authorization

Every existing Stream link leads to the existing watch page. That page asks the backend for purchase status before it mounts the video player. Guests are asked to sign in. A non-purchaser sees the existing checkout component, adapted to streaming purchase terms. A pending receipt displays an approval message and status-refresh action.

The purchase request uses the authenticated session user and the movie's database price. Client-supplied amount, user ID, booking ID or supposed success status cannot set the purchase entitlement. Within a serializable transaction, the backend obtains/creates the unique customer/movie purchase row and records payment through the existing `PaymentRepository`.

- Demo card: creates an APPROVED payment, with a `DEMO-STREAM-...` transaction reference. No real gateway request or money movement occurs.
- Bank slip: creates a PENDING payment with the uploaded test receipt. The existing counter queue now includes cinema and streaming receipts. Only the existing authorized manager/counter verification paths approve/reject them.
- Repeated purchase: if already APPROVED or PENDING, returns the existing status without another payment. A rejected receipt may be followed by a new payment attempt.
- Entitlement: an approved `payments` row joined to the matching `streaming_purchases` row. There is no independent browser flag granting access.

The backend applies the approved-purchase check before returning a stream URL, saving playback progress or generating a download. Download-history responses also omit links without approved purchase access. A direct frontend watch URL or changed browser state cannot bypass these API checks. After payment submission, the frontend re-reads backend access status; it does not unlock based only on its success callback.

This reuses the project's URL-based media delivery. Media URLs are disclosed only after app authorization, but externally public files can still be copied/shared outside the application after disclosure. No DRM, authenticated CDN, signed media expiry, server-side transcoding, or protection of another provider's public URL is claimed. Download UI now accurately offers the configured source rather than promising nonexistent quality variants/expiry. The existing JSON field name `signedDownloadUrl` is retained for compatibility; it is not cryptographically signed.

## 8. API changes

All paths below are prefixed by `/api`. Existing session-cookie authentication and staff guards remain in use.

| Method/path | Behavior |
|---|---|
| PUT `/showtimes/{id}` | Existing endpoint, now exposed in UI; validates fields/active hall and protects unbooked edits with transaction locks. |
| PUT `/halls/{id}` | Name/screen edits, safe unreferenced resize/move, preserves IDs. |
| POST `/movies`, PUT `/movies/{id}` | Existing media fields validated; optional positive `streamingPrice` saved. |
| GET `/movies`, GET `/movies/{id}` | Includes `streamingPrice` alongside existing poster/trailer fields. |
| GET `/support/tickets` | Includes owner ID and server-calculated `editRemainingMs`. |
| PUT `/support/tickets/{id}` | Owner-only, four editable customer fields, strict 30-minute SQL condition. |
| DELETE `/support/tickets/{id}` | Existing ownership check; no age restriction; now exposed to customers. |
| GET `/stream/{movieId}/access` | New: current user's purchased/status/price/availability, no movie-media URL. |
| POST `/payments/streaming/{movieId}` | New: existing demo payment methods create a streaming payment using database price. |
| GET `/stream/{movieId}` | Existing: approved purchase required before media URL is returned. |
| POST `/stream/{movieId}/progress` | Existing: approved purchase required. |
| POST `/streaming/download` | Existing: session identity and approved purchase required. |
| GET `/streaming/downloads/user/{userId}` | Existing ownership check plus entitlement filtering of returned links. |
| GET `/counter/slips/pending` | Existing queue now returns pending booking and streaming receipts. |
| PUT `/counter/slips/{paymentId}/verify`, POST `/payments/verify` | Existing verification now handles streaming payments without changing a cinema booking. |

Staff/support status and unrelated existing endpoints retain their behavior. Full changed paths with file-by-file reasons are listed in `TARGETED-CHANGED-FILES.md`. `targeted-changes.patch` is a reviewable diff against **this uploaded ZIP**, separate from the earlier repair's patch.

## 9. Configuring a full-movie URL

No real media files were supplied. Set a price and streaming availability in the movie editor. For a movie whose full media URL is absent or still a placeholder, use its actual database ID and a licensed, browser-playable URL in SSMS:

```sql
USE movie_reservation_db;
DECLARE @movie_id BIGINT = 123; -- replace with the real movie ID
DECLARE @url NVARCHAR(500) = N'https://your-media-host/your-movie.mp4';
IF NOT EXISTS (SELECT 1 FROM dbo.movies WHERE movie_id=@movie_id)
    THROW 50000, 'Movie ID does not exist.', 1;
UPDATE dbo.media_streams SET stream_url=@url WHERE movie_id=@movie_id;
IF @@ROWCOUNT=0
    INSERT INTO dbo.media_streams(movie_id,stream_url) VALUES(@movie_id,@url);
```

Do not run the example without replacing both values. A normal YouTube watch-page URL is suitable for the trailer link but is not a direct HTML-video movie source. The backend checks URL configuration/syntax, not network reachability. Test the actual source in your browser. Existing purchases are not erased if staff change the movie's price later.

## 10. Tests performed and their limits

| Check | Result |
|---|---|
| `tsc --noEmit` | Passed. |
| Existing `tests/frontend-persistence.cjs` | 17 checks passed, including session identity, POST/PUT routing, failure behavior, booking request IDs and bank-slip method. API doubles, not SQL Server. |
| New `tests/targeted-features.cjs` | 21 checks passed: media URL handling/fallbacks, show/hall edit IDs and values, ticket UI expiry/deletion, unpurchased/pending/approved/guest watch states and returning purchase access. Hook/router/API doubles, not a real browser. |
| `MediaContractCheck` | 14 checks passed after compiling the real URL helper and payment model with Java's compiler. No Spring/database involved. |
| Backend Java syntax parser | 98 main/test files parsed without syntax errors. This is not full type/dependency compilation. |
| Maven test/build | Blocked before compilation: missing parent dependency and unreachable Maven Central. |
| Vite production build | Blocked by missing Linux Rolldown native binding in supplied dependencies. |
| New `TargetedFeatureTest` | Seven JUnit unit tests provided; NOT executed here because Maven was blocked. |
| New `TargetedSqlServerTest` | Opt-in real HTTP/SQL Server integration suite provided; NOT executed here. |
| Active-source storage scan | Zero `localStorage` or `sessionStorage` references in frontend/backend active source. Archived legacy UI text remains unchanged. |

Type errors found during implementation were corrected before the final type check. An expiry test initially depended on a few milliseconds of test runtime; its fixture was made deterministic and the final targeted suite passed. No dependency/framework versions or lockfiles were changed to bypass the environment's build limitations. Evidence is under `verification/targeted/results/`.

## 11. Run tests on your computer

First use the application launch steps in `README-TARGETED-UPDATE.md`. From its `SE Project` folder, frontend checks are:

```bat
cd cinema-connect
npm.cmd ci
npm.cmd run typecheck
node tests\frontend-persistence.cjs
node tests\targeted-features.cjs
npm.cmd run build
```

In a separate Command Prompt, from the `SE Project` folder:

```bat
set "JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.20.101-hotspot"
set "PATH=%JAVA_HOME%\bin;%PATH%"
cd backend
mvnw.cmd test
```

With no `TEST_DB_URL`, the SQL Server test is skipped; unit tests should run. The standalone compiler/contract check runs from the project root with `java verification/targeted/RunMediaContractCheck.java`.

For automated real database verification, create a **separate disposable database** named `movie_reservation_test` in SSMS. Do not point tests at your working database. From the backend folder:

```bat
set "TEST_DB_URL=jdbc:sqlserver://localhost:1433;databaseName=movie_reservation_test;encrypt=false;trustServerCertificate=true"
set "TEST_DB_USERNAME=sa"
set "TEST_DB_PASSWORD=YOUR_LOCAL_SQL_SERVER_PASSWORD"
mvnw.cmd -Dtest=TargetedSqlServerTest test
```

Enter your actual password locally. This suite creates uniquely named fixtures, runs the real backend on a random port, uses real cookie sessions and checks SQL records. It covers media create/edit, hall ID preservation/resize safeguards, show editing/conflicts/prices, unauthorized writes, ticket updates just before/at the deadline, deletion after expiry, unpurchased stream/download rejection, demo purchase, price tampering, duplicate submission, relogin persistence, pending/rejected/approved receipts, staff authorization, existing reservation/card payment and review CRUD, and repeatable migration. It leaves fixtures in the disposable test database for inspection. The test refuses a URL without the explicit `movie_reservation_test` database name. It does not test actual movie delivery: its example media URL is an authorization fixture.

## 12. Manual verification before your viva

1. Sign in using your existing accounts. Confirm old movies, halls, shows, bookings and reviews still appear.
2. Create a new hall; record its ID and one seat ID in SSMS. Edit name/screen type and refresh. Resize it before any shows exist; verify retained seats keep their IDs. Once a show references it, verify resize/theatre change is rejected.
3. Schedule an unbooked show, edit time and price, refresh and inspect `shows` plus `show_seats`. Try an overlapping slot and confirm rejection. Book a seat and confirm rescheduling is rejected.
4. Add/edit movie poster and trailer URLs. Refresh the catalogue/details page; check the image and external trailer. Check an old movie with empty media fields. Try a broken poster to check the fallback.
5. Create a support ticket and edit it immediately. After 30 minutes, keep the form open and try saving: the backend must reject it. Confirm Delete still works. The automated test exercises the deadline without waiting on a disposable test record.
6. Configure price and usable media. As a customer without a purchase, open the watch URL directly: checkout appears. In browser DevTools → Network, an unpaid `/api/stream/{id}` or `/api/streaming/download` request must be rejected.
7. Complete a demo card checkout; inspect joined `streaming_purchases` and `payments` rows with APPROVED status. Reload, sign out/in, and restart the servers: access should remain because it is in SQL Server. Confirm there is no second payment when reopening/retrying.
8. With another account, submit a bank receipt. Confirm both stream and download are blocked while PENDING. In staff overview, refresh the queue, reject it and confirm it stays blocked. Submit again, approve it, refresh the customer's payment status, then verify stream/download.
9. Perform an existing cinema reservation, receipt review, cancellation, review update/delete and support status change to check local regression behavior.
10. Open `verification/targeted/database-checks.sql` in SSMS to see the actual records. The browser's visible success message alone is not proof of persistence.

## 13. Viva explanation

For show, hall, movie and ticket changes, the path is: **existing form → API service → HTTP POST/PUT/DELETE → controller → JdbcTemplate → SQL Server → GET refresh**. These direct-JDBC modules do not have a separate service/repository class just for appearance.

For purchases, the path is: **existing checkout → payment endpoint → PaymentService → PaymentRepository → payments + streaming_purchases**. For playback/download it is: **watch page/player → access endpoint/service → purchase repository → approved payment lookup → authorized media response**.

CREATE uses POST and database-generated IDs. READ uses GET and maps saved rows back to the UI. UPDATE uses PUT with the existing record ID. DELETE uses DELETE with ownership/reference checks. PATCH remains the staff ticket-status operation. React state holds the latest display data; it is not the permanent database.

Explain three key ideas: (1) authentication identifies the user from the server session, (2) authorization/business rules are enforced by the backend even when the UI hides a button, and (3) transactions make related changes commit together or roll back. The ticket deadline uses the database's clock. Streaming entitlement means an approved payment exists for that user and movie. A demo card payment demonstrates this database flow but does not integrate a real payment gateway.
