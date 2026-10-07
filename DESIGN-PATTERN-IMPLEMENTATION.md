# Design Pattern Implementation - Safe Refactor Copy

This folder is a separate copy of the working Movie Reservation System. The original uploaded project was not modified.

## Safety constraints followed

- Frontend files were not changed.
- Database migration/resource files were not changed.
- Existing REST mapping annotations/endpoints were kept unchanged.
- Existing SQL tables/columns were not changed.
- Existing authentication/authorization logic was not redesigned.
- Recommendation eligibility remains **3 watch-history records** (`COUNT(*) >= 3`).
- Existing refund percentages and time windows remain unchanged.
- Existing streaming purchase check remains enforced before download.
- Existing 30-minute support-ticket edit rule remains unchanged.

## Pattern mapping by member/module

| Module | Pattern | Main reason | Existing behavior preserved |
|---|---|---|---|
| Theatre & Seat Management | Factory | Centralize creation of REGULAR/PREMIUM/VIP seat specifications and prices | Same tiers, same prices, same seat numbering |
| Movie Recommendation & Feedback | Strategy | Encapsulate the existing genre-affinity recommendation algorithm behind a strategy interface | Same SQL inputs, weights, scoring, sort and limit behavior; eligibility threshold remains 3 |
| Movie & Show Scheduling | Strategy | Separate preview and transactional conflict-check algorithms behind a common interface | Same overlap rules and DB locking behavior |
| Online Movie Streaming | Decorator | Wrap the core download operation with purchase-entitlement validation | Same purchase gate, streamable check, URL validation and download recording |
| Ticket Reservation & Counter Service | Strategy | Replace refund if/else policy selection with interchangeable refund strategies | >24h=90%, 4-24h=50%, <4h=0% |
| Help, Support, Promotions & Reporting | Observer | Notify independent observers when support-ticket state changes | Existing support persistence/API unchanged; observers are side-effect-light logging observers |

## New pattern packages

- `modules/theatre/pattern/factory`
- `modules/recommendation/pattern/strategy`
- `modules/scheduling/pattern/strategy`
- `modules/booking/pattern/strategy`
- `modules/streaming/pattern/decorator`
- `modules/support/pattern/observer`

## Existing files intentionally modified

- `TheatreController.java`
- `RecommendationRepositoryImpl.java`
- `ShowtimeController.java`
- `BookingRefundServiceImpl.java`
- `StreamingServiceImpl.java`
- `SupportController.java`

No controller endpoint paths were changed.

## Build verification status

A Maven compile was attempted in the isolated environment, but Maven Central could not be reached to resolve `spring-boot-starter-parent:3.2.3`. This is an environment/network dependency-resolution limitation, not a Java compilation error reported by Maven.

A secondary `javac` parse attempt found no syntax-form diagnostics in the changed sources; expected unresolved Spring/SLF4J symbols remained because the Maven dependency classpath was unavailable.

Before replacing the current working backend, compile and test this copy on the same Windows machine where the original project already runs.

## Recommended local verification command

From the `backend` folder:

```bat
mvnw.cmd clean test
```

If the project currently has no useful automated tests, at minimum run:

```bat
mvnw.cmd clean compile
```

Then launch the backend using the project's existing `run-backend.bat` / `run-all.bat` workflow and execute the regression checklist in `DESIGN-PATTERN-TEST-CHECKLIST.md`.
