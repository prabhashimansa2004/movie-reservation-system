# API and persistence inventory

Base URL: `http://localhost:8080/api`. JSON responses use the project's `ApiResponse` envelope (normally `{success,message,data}`). Axios unwraps the envelope in `src/services/api.js`; session cookies are sent with `withCredentials: true`. Private endpoints need login. Catalog writes need staff access; customer-specific mutations apply session ownership. See the source-level annotation listing in `verification/endpoint-annotations.txt` for each controller declaration.

These are implemented endpoints, not a statement that each has been exercised against live SQL Server in this environment.

| Module | Method and path (relative to `/api`) | Database / behavior |
|---|---|---|
| Auth | POST `/auth/register/customer` | users, customer_profiles, customer_preferences |
| Auth | POST `/auth/login`, `/auth/logout` | Validate BCrypt user; create/invalidate server session |
| Reset | POST `/auth/forgot-password/request`, `/auth/forgot-password/verify` | password_resets, users; requires explicit local demo flag |
| Profile | GET, PUT, DELETE `/users/me` | Current user's stored profile/account; deletion blocked by active reservations |
| Movies | GET, POST `/movies`; GET, PUT, DELETE `/movies/{id}` | movies; delete blocked when bookings exist |
| Theatres | GET `/theatres` | theatres |
| Halls | GET, POST `/halls`; PUT, DELETE `/halls/{id}` | screen_halls; create generates seats; dependencies restrict deletion |
| Layout | GET, PUT `/halls/{id}/seats` | seats and corresponding available show_seats; request `{seats:[...]}` |
| Shows | GET, POST `/showtimes`; PUT, DELETE `/showtimes/{id}` | shows, show_seats; transactional scheduling |
| Availability | GET `/showtimes/{id}/seat-map`; POST `/showtimes/conflict-check` | Real seats/status and overlapping shows |
| Promotions | GET, POST `/promotions`; PUT, DELETE `/promotions/{id}` | promotions |
| Promo check | GET `/promotions/validate/{code}` | Date/active/usage checks; final amount checked during reservation |
| Booking | GET, POST `/bookings`; POST `/bookings/reserve` | bookings, tickets, show_seats, payments in reservation transaction |
| User bookings | GET `/bookings/user/{userId}` | Owner/staff restricted |
| Cancellation | POST `/bookings/{id}/cancel`; DELETE `/bookings/{id}` | Status change, seat release, refund record; not physical booking deletion |
| E-ticket | GET `/bookings/{id}/e-ticket` | Persisted ticket IDs/tokens/seats |
| Bank details | GET `/payments/bank-details` | Explicit example/demo configuration, not a real bank integration |
| Payments | GET `/payments/pending`; POST `/payments/verify` | Staff-only pending rows/verification |
| Receipt compatibility | POST `/payments/upload-slip` | Existing booking ownership checks; rejects duplicate payment submission |
| Counter | GET `/counter/slips/pending`; PUT `/counter/slips/{paymentId}/verify` | Real pending receipts; manager/counter approval or rejection |
| Deprecated checkout | POST `/payments/checkout` | Deliberately returns error directing callers to atomic `/bookings/reserve`; frontend no longer uses it |
| Reviews | GET `/reviews`; GET, POST `/movies/{movieId}/reviews`; PUT, DELETE `/reviews/{id}` | ratings_reviews; mutation by owner |
| Playlists | GET, POST `/watchlists`; PUT, DELETE `/watchlists/{id}` | playlists, playlist_items; current user |
| Playlist items | POST `/watchlists/{id}/items`; DELETE `/watchlists/{id}/items/{movieId}` | Items plus synchronization to original recommendation watchlist tables |
| Playback | GET `/stream/{movieId}`; POST `/stream/{movieId}/progress` | media_streams; watch_history upsert |
| History | GET, DELETE `/stream/history`; DELETE `/stream/history/{id}`; GET `/stream/continue-watching` | Current-user watch history (continue-watching is a history alias) |
| Downloads | POST `/streaming/download`; GET `/streaming/downloads/user/{userId}` | Configured media URL and downloads request records |
| Recommendations | GET `/customer/recommendations`, `/customer/recommendations/{userId}` | Actual movie/preferences/history/review/watchlist signals; session ownership |
| Support | GET, POST `/support/tickets`; PUT, PATCH, DELETE `/support/tickets/{id}` | support_tickets; PATCH status is staff-only |
| Replies | GET, POST `/support/tickets/{id}/replies` | support_replies; ticket access check |
| Overview | GET `/manager/overview` | SQL aggregate counts/revenue, no fabricated fallback |

## Important JSON contracts

- Registration: `{name,email,password,phoneNumber,preferredGenres}`. Login: `{email,password,expectedRole}` (backend role name such as `CUSTOMER`). Registration does not itself establish a login session.
- Profile: `{name,email,phone,city}`. Server chooses the current user.
- Movie: `{title,synopsis,genre,durationMins,releaseDate,language,rating,posterUrl,backdropUrl,trailerUrl,streamable,popularity,director,cast}`. `rating` here is a certificate string such as `PG`, not the average review score. `releaseDate` is `YYYY-MM-DD`.
- Hall: `{theatreId,name,screenType,totalRows,totalCols}`. Seat edits contain actual database IDs and supported category/status values.
- Showtime: `{movieId,hallId,date,startTime,endTime,priceMultiplier}`. Date `YYYY-MM-DD`, times `HH:mm`; end follows start on the same date.
- Promotion: `{code,title,type,discount,minSpend,isStackable,startsOn,endsOn,active,banner}`. `type` is `percentage` or a fixed-amount option; booleans are actual JSON booleans.
- Review: `{rating,title,body}`; rating 1–5. The user comes from the session.
- Reservation: `{userId,showId,seatIds,paymentMethod,promoCode,slipImageUrl,transactionReference}`. IDs are numeric; payment method `ONLINE_CARD` or `BANK_SLIP`. The controller replaces `userId` with authenticated session identity. Actual prices are calculated on the backend.
- Receipt verification: `{status:"APPROVED"|"REJECTED",notes}`. Staff ID comes from session.
- Playback: `{seconds}`. Server caps progress to movie duration and derives completion.
- Support create: `{subject,category,priority,message}`; edit `{subject,message}`; status `{status}`; reply `{message}`.

`services/api.js` maps the UI methods to these paths. `AppContext.tsx` converts API IDs and fields into the existing UI types. Form/dialog handlers await those methods and only close/show success after the write is acknowledged. Business lists start empty, then load from GET responses. Transient seat selection, modal state, filters and unsaved inputs remain React state because they are not saved records.
