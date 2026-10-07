-- Run in SSMS against YOUR TEST database after performing UI operations.
USE movie_reservation_db;
-- Replace these values with the email/title entered in the UI.
DECLARE @email NVARCHAR(100) = N'you@example.com';
DECLARE @title NVARCHAR(200) = N'Viva persistence test';
SELECT user_id,name,email,role FROM users WHERE email=@email;
SELECT movie_id,title,description,release_date FROM movies WHERE title LIKE @title + '%';
SELECT r.* FROM ratings_reviews r JOIN users u ON u.user_id=r.user_id WHERE u.email=@email;
SELECT p.*,i.movie_id FROM playlists p LEFT JOIN playlist_items i ON i.playlist_id=p.playlist_id
JOIN users u ON u.user_id=p.user_id WHERE u.email=@email;
SELECT h.* FROM watch_history h JOIN users u ON u.user_id=h.user_id WHERE u.email=@email;
SELECT t.* FROM support_tickets t JOIN users u ON u.user_id=t.user_id WHERE u.email=@email;
SELECT b.* FROM bookings b JOIN users u ON u.user_id=b.user_id WHERE u.email=@email;
SELECT p.payment_id,p.booking_id,p.payment_method,p.amount,p.status,p.transaction_reference,
       LEN(p.slip_image_url) AS receipt_characters
FROM payments p JOIN bookings b ON b.booking_id=p.booking_id JOIN users u ON u.user_id=b.user_id WHERE u.email=@email;
SELECT t.* FROM tickets t JOIN bookings b ON b.booking_id=t.booking_id JOIN users u ON u.user_id=b.user_id WHERE u.email=@email;
SELECT TOP 20 * FROM cancellations_refunds ORDER BY cancellation_id DESC;
-- Compare values BEFORE and AFTER edits/deletes and a backend restart.
-- Cancellation changes bookings.booking_status and releases show_seats;
-- it intentionally retains booking/payment records instead of deleting them.
