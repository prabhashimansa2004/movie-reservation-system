# Design Pattern Regression Checklist

Use the same SQL Server database and frontend that are known to work with the original backend. Do not make database schema changes for this design-pattern version.

## 1. Theatre & Seat Management - Factory

- Create a hall with 4 rows x 6 columns.
- Confirm 24 seats are generated.
- Confirm last row is VIP, row before it is PREMIUM, earlier rows are REGULAR.
- Confirm prices remain REGULAR=850, PREMIUM=1350, VIP=2100.
- Resize an unscheduled hall and verify missing seats are generated correctly.
- Edit a seat category and verify the corresponding base price is unchanged from prior behavior.

## 2. Recommendation & Feedback - Strategy

- Confirm `FeedbackRepositoryImpl` still uses `COUNT(*) >= 3` for recommendation eligibility.
- User with fewer than 3 watch-history items: verify existing eligibility behavior is unchanged.
- User with at least 3 watch-history items: open recommendations and compare the response with the original backend.
- Verify match score/order and `Because You Watched` behavior.
- Submit/edit/delete a review and confirm review functionality is unaffected.

## 3. Movie & Show Scheduling - Strategy

- Run the conflict-check endpoint for a free time slot: expect no conflict.
- Run it for an overlapping time slot: expect conflict.
- Create a non-overlapping show and verify seats are populated.
- Attempt an overlapping show: expect the same rejection message/behavior.
- Update a show with no bookings and verify it works.
- Attempt to update a show that has bookings and verify it is still blocked.

## 4. Streaming - Decorator

- User without purchase entitlement: download request must be rejected.
- User with approved purchase: download request must proceed.
- Non-streamable movie: must still be rejected.
- Placeholder/invalid media URL: must still be rejected.
- Valid configured media URL: download record should still be created.
- Existing playback/purchase flow should remain unchanged.

## 5. Ticket Reservation - Strategy

Test cancellation at these boundaries with the same booking amounts as the original:

- More than 24 hours before show: 90% refund.
- Exactly 24 hours before show: 50% refund.
- Between 4 and 24 hours: 50% refund.
- Exactly 4 hours before show: 50% refund.
- Less than 4 hours: 0% refund.
- Pending booking: original amount remains zero under existing behavior.
- Confirm booking status, seat release, payment rejection, and cancellation record still occur.

## 6. Support / Promotions / Reporting - Observer

- Create support ticket: ticket persists and request succeeds.
- Edit within 30 minutes: still succeeds.
- Edit after 30 minutes: still rejected.
- Change status as authorized staff: still succeeds.
- Add reply: still succeeds.
- Delete ticket: still succeeds for an authorized user.
- Check backend log and confirm observer log entries appear after state-changing actions.

## Final integration regression

- Login and role checks.
- Browse movies.
- Schedule a show.
- Hall/seat management.
- Reserve ticket/payment.
- Cancel/refund.
- Purchase streaming access and stream/download.
- Recommendations/reviews.
- Support ticket operations.

If any regression appears, keep using the original backend and compare only the relevant pattern module; the original uploaded project remains untouched.
