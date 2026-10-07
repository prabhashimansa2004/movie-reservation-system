# Start here — five targeted updates

This ZIP updates your existing project. It retains React/TanStack/Vite, Spring Boot 3.2.3, Java 17, Spring JDBC and SQL Server. Your original launcher and database connection settings are unchanged.

**Implementation is included. Live SQL Server testing could not be performed here.** Read `TARGETED-UPDATE-REPORT.md` for the exact tests and limits. Earlier repair reports describe the previous version; this document covers the new changes.

## First launch on your computer

1. Close the old frontend and backend windows so ports 8080 and 8081 are free.
2. In SQL Server Management Studio, back up `movie_reservation_db` (right-click database → Tasks → Back Up → Full). Keep your previous project folder too.
3. Extract this ZIP into a separate folder. Inside it, open `SE Project`.
4. Double-click your existing `Start-Cinema.bat`. It was preserved byte-for-byte, including your saved local settings. The frontend dependencies are not bundled; the launcher installs them if missing. You can also install them explicitly using the commands below.
5. Wait until the backend prints `Started MovieReservationApplication`. The backend automatically applies the new repeatable migration. Do not run `schema-sqlserver.sql` manually against your existing database.
6. Open `http://localhost:8081`. Keep the two server windows running. Existing accounts and their database passwords/roles are retained.

If the launcher opens the browser before startup completes, refresh after the backend reports it started. Avoid launching a second backend while one is already running.

If frontend dependencies need installation, open Command Prompt in the extracted `SE Project` folder:

```bat
cd cinema-connect
npm.cmd ci
npm.cmd run dev
```

For the backend, use the existing `Start-Cinema.bat` to retain its database credentials, or run `run-backend.bat` from a terminal with the same `JAVA_HOME`, `DB_URL`, `DB_USERNAME` and `DB_PASSWORD` settings. No password change is required.

## Where to find the features

- Staff → Show scheduling → pencil button → edit → Save changes.
- Staff → Theatre & seat management → hall pencil button → edit → Save changes.
- Staff → Movie catalogue → Add/Edit movie → Poster URL / Trailer URL.
- Help & support → your ticket → Edit within 30 minutes, or Delete at any time.
- Stream → movie → purchase screen when unpurchased, player when approved.
- Staff overview → Refresh payment queue → approve/reject booking **or streaming** receipts.

## Before testing streaming purchases

1. Edit a movie as staff, enable online streaming and set its **Streaming purchase price (LKR)**. Existing movies intentionally start with no price; no price was guessed.
2. A playable movie URL must exist in the existing `media_streams` table. The old sample `cdn.cineverse.com` URLs are placeholders. A trailer URL is separate from the full movie URL.
3. The report provides the SQL template for configuring a licensed movie URL.
4. Sign in as a customer, open the movie through Stream, and complete the demo checkout. Card payments remain simulated; use test details. Bank receipts stay pending until authorized staff approve them.
5. Refresh or sign out/in: approved purchase access is read from SQL Server, not browser storage.

Open `verification/targeted/database-checks.sql` in SSMS to inspect the saved records. The complete report includes a step-by-step verification checklist and optional automated SQL Server tests.
