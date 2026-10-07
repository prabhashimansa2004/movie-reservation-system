# Changed files and why

This list compares the corrected source with the uploaded ZIP, ignoring line-ending-only changes, dependency folders, IDE settings, Git metadata and generated builds. `changes.patch` contains the corresponding text diff. Original inactive JSX screens are preserved as `.txt` references instead of being discarded.

## Important files and changes

| File/group | What changed and why |
|---|---|
| `cinema-connect/src/services/api.js` | Real Axios methods, session credentials, correct URL/method mapping, no token storage or swallowed API failures. |
| `cinema-connect/src/context/AppContext.tsx` | Removes seeded business state; restores real session; loads API records; awaits CRUD and reloads; distinguishes committed write from failed follow-up refresh; maps IDs, certificates, payment and promo data. |
| `cinema-connect/src/lib/mock-data.ts` | Retains shared types/constants/FAQ only; removes fake database arrays while preserving imports. |
| Frontend routes, forms and navigation | Await persisted operations; use real identity and role; show backend errors; remove demo login and fake success; preserve existing UI. |
| SeatMap/CheckoutPayment | Real show-seat IDs/prices/status; receipt sent with reservation; meaningful async confirmation; explicit payment-demo text. |
| VideoPlayer/ETicket | Uses configured video and persisted progress; booking reference and print view replace fabricated playback/QR claims. |
| Recommendation hooks/components | Read database-backed history/reviews/playlists; shared review persistence; no storage-based recommendation records. |
| `backend/.../config/DatabaseConfig.java` | Fresh-only schema initialization and additive upgrades; prevents destructive reset on every restart; errors stop initialization. |
| `backend/src/main/resources/application.properties` | Environment-driven SQL Server credentials/URL, session/CORS settings, explicit reset-demo flag; removed bind-value tracing. |
| `schema-sqlserver.sql` / `migration-persistence.sql` | Preserve original schema design; remove runtime DROP/reseed, generate complete seed seat maps; add missing UI persistence fields/tables. |
| `CurrentUser`, `SessionGuard`, `WebConfig`, `SecurityConfig` | Server session identity, role/ownership restrictions and compatible credentialed CORS. |
| Auth controller/service/repository | Database-authenticated session, validation, SQL Server password-reset SQL and saved genre preferences; no fake token or success fallback. |
| `ProfileController`, `ReviewController`, `WatchlistController`, `PlaybackController`, `SupportController`, `JdbcWrites` | Missing database-backed CRUD and generated-key helpers for existing UI functions. |
| Catalog Movie/Showtime/Theatre/Promotion controllers | Compatible JSON-to-column mapping; PUT endpoints; dates/discount flags; real seat data; overlap/dependency checks. |
| Booking controller/service/repository and reservation DTO | Correct user/show/seat IDs; atomic reservation/payment; actual seat prices and promo validation; owned reads/cancellation. |
| Payment/BankSlip controller/service/repositories | Correct SQL column mappings; actual receipt rows/verification; duplicate checks; no fake pending rows; card demo identified honestly. |
| Refund service | Cancellation row locking, pending-payment rejection and correct unpaid refund accounting. |
| Recommendation/overview/streaming/seat repositories | Replace fabricated fallback rows/metrics; correct schema names, persist signals and seat status, require configured media. |
| `reference/legacy-ui/*.txt` | Preserve unused demo implementations outside runtime source; prevent duplicate JSX modules shadowing TSX. |
| Launchers, `.env.example`, `backend/mvnw`, package scripts/tsconfig | Quoted paths, environment setup, platform reinstall, typecheck and API-boundary tests; no framework replacement. |
| `verification/`, `README-REPAIRED.md`, `API-ENDPOINTS.md` | Repeatable local checks, SQL queries, endpoints, setup/viva explanation and honest testing limits. |

Backend shorthand above is relative to `backend/src/main/java/com/moviereservation/`; exact paths follow.

## Complete changed source/document inventory

| Status | Path |
|---|---|
| added | `API-ENDPOINTS.md` |
| added | `README-REPAIRED.md` |
| added | `backend/mvnw` |
| modified | `backend/pom.xml` |
| added | `backend/src/main/java/com/moviereservation/common/CurrentUser.java` |
| added | `backend/src/main/java/com/moviereservation/common/JdbcWrites.java` |
| modified | `backend/src/main/java/com/moviereservation/common/exception/GlobalExceptionHandler.java` |
| modified | `backend/src/main/java/com/moviereservation/config/DatabaseConfig.java` |
| modified | `backend/src/main/java/com/moviereservation/config/SecurityConfig.java` |
| added | `backend/src/main/java/com/moviereservation/config/SessionGuard.java` |
| added | `backend/src/main/java/com/moviereservation/config/WebConfig.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/auth/controller/AuthController.java` |
| added | `backend/src/main/java/com/moviereservation/modules/auth/controller/ProfileController.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/auth/repository/impl/AuthRepositoryImpl.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/auth/service/impl/AuthServiceImpl.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/booking/controller/BookingController.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/booking/dto/ReservationRequest.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/booking/repository/impl/BookingRepositoryImpl.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/booking/service/impl/BookingRefundServiceImpl.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/booking/service/impl/BookingServiceImpl.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/payment/controller/BankSlipController.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/payment/controller/PaymentController.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/payment/repository/impl/BankSlipRepositoryImpl.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/payment/repository/impl/PaymentRepositoryImpl.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/payment/service/impl/PaymentServiceImpl.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/promotion/controller/PromotionController.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/recommendation/controller/RecommendationController.java` |
| added | `backend/src/main/java/com/moviereservation/modules/recommendation/controller/ReviewController.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/recommendation/repository/impl/FeedbackRepositoryImpl.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/recommendation/repository/impl/RecommendationRepositoryImpl.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/scheduling/controller/ManagerController.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/scheduling/controller/MovieController.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/scheduling/controller/ShowtimeController.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/scheduling/repository/impl/ManagerOverviewRepositoryImpl.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/scheduling/repository/impl/ShowSchedulingRepositoryImpl.java` |
| added | `backend/src/main/java/com/moviereservation/modules/streaming/controller/PlaybackController.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/streaming/controller/StreamingController.java` |
| added | `backend/src/main/java/com/moviereservation/modules/streaming/controller/WatchlistController.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/streaming/repository/impl/StreamingRepositoryImpl.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/streaming/service/impl/StreamingServiceImpl.java` |
| added | `backend/src/main/java/com/moviereservation/modules/support/controller/SupportController.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/theatre/controller/TheatreController.java` |
| modified | `backend/src/main/java/com/moviereservation/modules/theatre/repository/impl/SeatRepositoryImpl.java` |
| modified | `backend/src/main/resources/application-mysql.properties` |
| modified | `backend/src/main/resources/application.properties` |
| added | `backend/src/main/resources/migration-persistence.sql` |
| modified | `backend/src/main/resources/schema-sqlserver.sql` |
| added | `cinema-connect/.env.example` |
| modified | `cinema-connect/package.json` |
| removed/archived | `cinema-connect/src/App.jsx` |
| removed/archived | `cinema-connect/src/components/BankSlipViewer.jsx` |
| removed/archived | `cinema-connect/src/components/CheckoutPayment.jsx` |
| modified | `cinema-connect/src/components/CheckoutPayment.tsx` |
| modified | `cinema-connect/src/components/ETicket.tsx` |
| removed/archived | `cinema-connect/src/components/ForgotPassword.jsx` |
| removed/archived | `cinema-connect/src/components/Login.jsx` |
| modified | `cinema-connect/src/components/MovieFeedbackModal.jsx` |
| removed/archived | `cinema-connect/src/components/PersonalizedRecommendations.jsx` |
| modified | `cinema-connect/src/components/PersonalizedRecommendationsSection.jsx` |
| removed/archived | `cinema-connect/src/components/RecommendationShelf.jsx` |
| removed/archived | `cinema-connect/src/components/SeatMap.jsx` |
| modified | `cinema-connect/src/components/SeatMap.tsx` |
| removed/archived | `cinema-connect/src/components/SidebarNav.jsx` |
| removed/archived | `cinema-connect/src/components/StreamPlayer.jsx` |
| modified | `cinema-connect/src/components/VideoPlayer.tsx` |
| modified | `cinema-connect/src/components/layout/Navbar.tsx` |
| modified | `cinema-connect/src/context/AppContext.tsx` |
| modified | `cinema-connect/src/hooks/useRecommendationSignals.js` |
| modified | `cinema-connect/src/hooks/useRecommendations.js` |
| modified | `cinema-connect/src/lib/mock-data.ts` |
| removed/archived | `cinema-connect/src/pages/Home.jsx` |
| modified | `cinema-connect/src/routes/book.$showtimeId.tsx` |
| modified | `cinema-connect/src/routes/forgot-password.tsx` |
| modified | `cinema-connect/src/routes/index.tsx` |
| modified | `cinema-connect/src/routes/login.tsx` |
| modified | `cinema-connect/src/routes/movies.$movieId.tsx` |
| modified | `cinema-connect/src/routes/profile.tsx` |
| modified | `cinema-connect/src/routes/register.tsx` |
| modified | `cinema-connect/src/routes/staff.halls.tsx` |
| modified | `cinema-connect/src/routes/staff.index.tsx` |
| modified | `cinema-connect/src/routes/staff.movies.tsx` |
| modified | `cinema-connect/src/routes/staff.promotions.tsx` |
| modified | `cinema-connect/src/routes/staff.showtimes.tsx` |
| modified | `cinema-connect/src/routes/staff.tickets.tsx` |
| modified | `cinema-connect/src/routes/staff.tsx` |
| modified | `cinema-connect/src/routes/stream.tsx` |
| modified | `cinema-connect/src/routes/support.tsx` |
| modified | `cinema-connect/src/routes/tickets.tsx` |
| modified | `cinema-connect/src/routes/watch.$movieId.tsx` |
| modified | `cinema-connect/src/services/api.js` |
| added | `cinema-connect/tests/frontend-persistence.cjs` |
| modified | `cinema-connect/tsconfig.json` |
| added | `reference/legacy-ui/App.jsx.txt` |
| added | `reference/legacy-ui/README.md` |
| added | `reference/legacy-ui/components__BankSlipViewer.jsx.txt` |
| added | `reference/legacy-ui/components__CheckoutPayment.jsx.txt` |
| added | `reference/legacy-ui/components__ForgotPassword.jsx.txt` |
| added | `reference/legacy-ui/components__Login.jsx.txt` |
| added | `reference/legacy-ui/components__PersonalizedRecommendations.jsx.txt` |
| added | `reference/legacy-ui/components__RecommendationShelf.jsx.txt` |
| added | `reference/legacy-ui/components__SeatMap.jsx.txt` |
| added | `reference/legacy-ui/components__SidebarNav.jsx.txt` |
| added | `reference/legacy-ui/components__StreamPlayer.jsx.txt` |
| added | `reference/legacy-ui/pages__Home.jsx.txt` |
| modified | `run-backend.bat` |
| modified | `run-frontend.bat` |
| added | `verification/RESULTS.txt` |
| added | `verification/api_smoke.py` |
| added | `verification/backend-build-attempt.txt` |
| added | `verification/database-verification.sql` |
| added | `verification/endpoint-annotations.txt` |
| added | `verification/frontend-build-attempt.txt` |

The package additionally includes this manifest and `changes.patch`. Excluded installed dependencies and generated files must be rebuilt locally. The original bundled Maven distribution and unchanged assets are retained.
