# Changed files for this update

Compared against the latest uploaded ZIP. Existing launchers, passwords, dependency manifests, lockfiles, CSS and unrelated modules are unchanged.

| File | Change | Reason |
|---|---|---|
| `README-TARGETED-UPDATE.md` | Added | Updated feature documentation or captured test evidence. |
| `TARGETED-UPDATE-REPORT.md` | Added | Updated feature documentation or captured test evidence. |
| `backend/src/main/java/com/moviereservation/common/MediaUrls.java` | Added | Validates optional HTTP/HTTPS media URLs against existing column limits. |
| `backend/src/main/java/com/moviereservation/config/DatabaseConfig.java` | Modified | Applies the new additive migration on backend startup. |
| `backend/src/main/java/com/moviereservation/modules/payment/controller/BankSlipController.java` | Modified | Keeps the shared verification response accurate for either payment target. |
| `backend/src/main/java/com/moviereservation/modules/payment/controller/PaymentController.java` | Modified | Adds authenticated streaming checkout using session identity. |
| `backend/src/main/java/com/moviereservation/modules/payment/model/Payment.java` | Modified | Adds an optional streaming-purchase relationship alongside optional booking ID. |
| `backend/src/main/java/com/moviereservation/modules/payment/repository/impl/BankSlipRepositoryImpl.java` | Modified | Includes streaming receipts in the existing counter queue. |
| `backend/src/main/java/com/moviereservation/modules/payment/repository/impl/PaymentRepositoryImpl.java` | Modified | Stores/reads either booking or streaming purchase payment targets. |
| `backend/src/main/java/com/moviereservation/modules/payment/service/PaymentService.java` | Modified | Extends the existing service contract with streaming purchase checkout. |
| `backend/src/main/java/com/moviereservation/modules/payment/service/impl/PaymentServiceImpl.java` | Modified | Processes streaming demo/pending payments, ignores client price, prevents duplicate payments, reuses staff verification. |
| `backend/src/main/java/com/moviereservation/modules/scheduling/controller/MovieController.java` | Modified | Validates media fields and stores/returns streaming prices. |
| `backend/src/main/java/com/moviereservation/modules/scheduling/controller/ShowtimeController.java` | Modified | Validates edits, checks active halls, and locks the edited show while preserving booking/conflict safeguards. |
| `backend/src/main/java/com/moviereservation/modules/streaming/controller/PlaybackController.java` | Modified | Adds access-status endpoint and enforces entitlement for URL/progress requests. |
| `backend/src/main/java/com/moviereservation/modules/streaming/controller/StreamingController.java` | Modified | Uses accurate authorized-download response wording. |
| `backend/src/main/java/com/moviereservation/modules/streaming/repository/StreamingPurchaseRepository.java` | Added | Queries persisted purchases/approved payments and locks customer/movie purchase rows. |
| `backend/src/main/java/com/moviereservation/modules/streaming/service/StreamingAccessService.java` | Added | Central approved-payment authorization and purchase availability/status. |
| `backend/src/main/java/com/moviereservation/modules/streaming/service/impl/StreamingServiceImpl.java` | Modified | Gates download creation/history URLs by approved purchase and removes guessed file sizes. |
| `backend/src/main/java/com/moviereservation/modules/support/controller/SupportController.java` | Modified | Returns server edit time remaining; enforces owner and atomic 30-minute update deadline. |
| `backend/src/main/java/com/moviereservation/modules/theatre/controller/TheatreController.java` | Modified | Supports metadata edits and safe resizing only without show references; retains existing seat IDs. |
| `backend/src/main/resources/migration-targeted-features.sql` | Added | Adds streaming price/purchase/payment target structures without deleting existing data; widens price precision. |
| `backend/src/test/java/com/moviereservation/TargetedFeatureTest.java` | Added | Seven JUnit tests for URL validation, purchase authorization and payment processing; not run here. |
| `backend/src/test/java/com/moviereservation/TargetedSqlServerTest.java` | Added | Opt-in real HTTP/SQL Server integration and regression suite for a dedicated test database; not run here. |
| `cinema-connect/src/components/CheckoutPayment.tsx` | Modified | Reuses the existing checkout with streaming-specific acknowledgement text. |
| `cinema-connect/src/components/MovieCard.jsx` | Modified | Filters media URLs and handles broken recommendation poster images. |
| `cinema-connect/src/components/MoviePoster.tsx` | Modified | Renders saved poster images with existing artwork fallback. |
| `cinema-connect/src/components/PersonalizedRecommendationsSection.jsx` | Modified | Uses each movie’s saved trailer instead of a fixed sample video. |
| `cinema-connect/src/components/VideoPlayer.tsx` | Modified | Clears stale media on navigation; enables download after authorized URL load; shows actual source-file download. |
| `cinema-connect/src/context/AppContext.tsx` | Modified | Adds ticket mutations and retains full creation time plus server-derived UI deadline. |
| `cinema-connect/src/lib/media-url.ts` | Added | Reusable browser media URL filter for forms, posters and trailer links. |
| `cinema-connect/src/lib/mock-data.ts` | Modified | Only extends existing TypeScript interfaces; adds no mock business data. |
| `cinema-connect/src/routes/movies.$movieId.tsx` | Modified | Opens the saved trailer safely from movie details. |
| `cinema-connect/src/routes/staff.halls.tsx` | Modified | Adds prefilled hall edit controls and capacity constraints. |
| `cinema-connect/src/routes/staff.index.tsx` | Modified | Displays and reviews both booking and streaming receipts from the existing payment queue. |
| `cinema-connect/src/routes/staff.movies.tsx` | Modified | Adds optional media inputs and streaming availability/price to the existing movie editor. |
| `cinema-connect/src/routes/staff.showtimes.tsx` | Modified | Adds prefilled show edit/save/cancel controls and excludes the current show from clash preview. |
| `cinema-connect/src/routes/support.tsx` | Modified | Adds customer ticket edit/delete controls and visible server-derived expiry countdown. |
| `cinema-connect/src/routes/watch.$movieId.tsx` | Modified | Checks server entitlement, shows shared checkout/pending state, and mounts player only for purchasers. |
| `cinema-connect/src/services/api.js` | Modified | Adds ticket update/delete, streaming access/purchase, and pending-payment service calls. |
| `cinema-connect/tests/targeted-features.cjs` | Added | 21 component/media behavior checks using explicit hook/API doubles. |
| `verification/targeted/MediaContractCheck.java` | Added | Executable Java URL and payment-model checks. |
| `verification/targeted/RunMediaContractCheck.java` | Added | Portable JDK compiler/runner for the standalone checks. |
| `verification/targeted/database-checks.sql` | Added | Read-only SQL queries for verifying persisted changes. |
| `verification/targeted/results/build-limitations.txt` | Added | Updated feature documentation or captured test evidence. |
| `verification/targeted/results/frontend-regression.txt` | Added | Updated feature documentation or captured test evidence. |
| `verification/targeted/results/frontend-targeted.txt` | Added | Updated feature documentation or captured test evidence. |
| `verification/targeted/results/java-contract.txt` | Added | Updated feature documentation or captured test evidence. |
| `verification/targeted/results/java-syntax.txt` | Added | Updated feature documentation or captured test evidence. |
| `verification/targeted/results/storage-scan.txt` | Added | Updated feature documentation or captured test evidence. |
| `verification/targeted/results/typecheck.txt` | Added | Updated feature documentation or captured test evidence. |

The report, this inventory and `targeted-changes.patch` are also included. Older repair reports/patches are retained as historical documentation.
