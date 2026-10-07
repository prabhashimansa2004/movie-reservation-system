-- Read-only checks after starting the updated backend and using the UI.
USE movie_reservation_db;
SELECT hall_id,hall_name,theatre_id,total_rows,total_cols,seating_capacity,screen_type FROM dbo.screen_halls ORDER BY hall_id DESC;
SELECT show_id,movie_id,hall_id,start_time,end_time,price_multiplier FROM dbo.shows ORDER BY show_id DESC;
SELECT show_id,MIN(price) AS lowest_seat_price,MAX(price) AS highest_seat_price FROM dbo.show_seats GROUP BY show_id;
SELECT movie_id,title,poster_url,trailer_url,streamable,streaming_price FROM dbo.movies ORDER BY movie_id DESC;
SELECT ticket_id,user_id,subject,category,priority,created_at,DATEADD(minute,30,created_at) AS edit_deadline,
 CASE WHEN created_at<=CURRENT_TIMESTAMP AND DATEADD(minute,30,created_at)>CURRENT_TIMESTAMP THEN 1 ELSE 0 END AS can_edit
 FROM dbo.support_tickets ORDER BY ticket_id DESC;
SELECT sp.purchase_id,sp.user_id,u.email,sp.movie_id,m.title,p.payment_id,p.payment_method,p.amount,p.status,p.transaction_reference,p.created_at,p.verified_at
 FROM dbo.streaming_purchases sp JOIN dbo.users u ON u.user_id=sp.user_id JOIN dbo.movies m ON m.movie_id=sp.movie_id
 LEFT JOIN dbo.payments p ON p.streaming_purchase_id=sp.purchase_id ORDER BY sp.purchase_id DESC,p.payment_id DESC;
SELECT d.download_id,d.user_id,d.movie_id,d.quality_tier,d.downloaded_at FROM dbo.downloads d ORDER BY d.download_id DESC;
-- In a disposable test database only, TargetedSqlServerTest creates/ages its own support ticket
-- to test the 30-minute boundary. Do not alter real customer ticket timestamps.
