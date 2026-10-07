-- =====================================================================
-- INITIAL SEED DATA: CineVerse Cinema & Stream
-- Standard ANSI SQL compatible with MySQL, SQL Server, and H2
-- =====================================================================

-- Users (BCrypt encrypted password: 'password123')
INSERT INTO users (user_id, name, email, password_hash, role) VALUES
(1, 'John Doe', 'john@example.com', '$2a$10$wE99h5Lpndq4d2cRzDqF4.y9g8oN4YJgT6vG3oX8u1Vf4Gf5Hk7Ki', 'CUSTOMER'),
(2, 'Sarah Jenkins', 'sarah.mgr@cinema.com', '$2a$10$wE99h5Lpndq4d2cRzDqF4.y9g8oN4YJgT6vG3oX8u1Vf4Gf5Hk7Ki', 'THEATRE_MANAGER'),
(3, 'Bob Cashier', 'bob.staff@cinema.com', '$2a$10$wE99h5Lpndq4d2cRzDqF4.y9g8oN4YJgT6vG3oX8u1Vf4Gf5Hk7Ki', 'TICKET_STAFF'),
(4, 'Alice Ops', 'alice.ops@cinema.com', '$2a$10$wE99h5Lpndq4d2cRzDqF4.y9g8oN4YJgT6vG3oX8u1Vf4Gf5Hk7Ki', 'OPS_STAFF');

-- Customer Profile
INSERT INTO customer_profiles (profile_id, user_id, phone_number, preferred_genres) VALUES
(1, 1, '+94771234567', 'Sci-Fi,Action,Thriller');

-- Theatres
INSERT INTO theatres (theatre_id, name, location, city, contact_number, total_halls) VALUES
(1, 'CineVerse IMAX Grand', '100 Galle Road, Colombo 03', 'Colombo', '+94112345678', 2),
(2, 'CineVerse Scope Dolby', '45 Ward Place, Colombo 07', 'Colombo', '+94117654321', 1);

-- Screen Halls
INSERT INTO screen_halls (hall_id, theatre_id, hall_name, seating_capacity, total_rows, total_cols, screen_type) VALUES
(1, 1, 'Hall 1 — IMAX Laser', 12, 3, 4, 'IMAX Laser 3D'),
(2, 1, 'Hall 2 — Dolby Atmos', 12, 3, 4, 'Dolby Atmos'),
(3, 2, 'Screen Luxe 1', 12, 3, 4, '4K RealD 3D');

-- Seats Grid for Hall 1
INSERT INTO seats (seat_id, hall_id, seat_number, row_char, col_num, tier, base_price) VALUES
(1, 1, 'A1', 'A', 1, 'REGULAR', 850.00), (2, 1, 'A2', 'A', 2, 'REGULAR', 850.00),
(3, 1, 'A3', 'A', 3, 'REGULAR', 850.00), (4, 1, 'A4', 'A', 4, 'REGULAR', 850.00),
(5, 1, 'B1', 'B', 1, 'PREMIUM', 1350.00), (6, 1, 'B2', 'B', 2, 'PREMIUM', 1350.00),
(7, 1, 'B3', 'B', 3, 'PREMIUM', 1350.00), (8, 1, 'B4', 'B', 4, 'PREMIUM', 1350.00),
(9, 1, 'C1', 'C', 1, 'VIP', 2100.00), (10, 1, 'C2', 'C', 2, 'VIP', 2100.00),
(11, 1, 'C3', 'C', 3, 'VIP', 2100.00), (12, 1, 'C4', 'C', 4, 'VIP', 2100.00);

-- Blockbuster Movies
INSERT INTO movies (movie_id, title, description, genre, duration_minutes, release_date, language, rating, poster_url, trailer_url) VALUES
(1, 'Dune: Part Two', 'Paul Atreides unites with Chani and the Fremen while seeking revenge.', 'Sci-Fi', 166, '2024-03-01', 'English', 'PG-13', 'https://images.unsplash.com/photo-1534447677768-be436bb09401', 'https://www.youtube.com/watch?v=Way9Dexny3w'),
(2, 'Oppenheimer', 'The story of American scientist J. Robert Oppenheimer and the atomic bomb.', 'Drama', 180, '2023-07-21', 'English', 'R', 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1', 'https://www.youtube.com/watch?v=uYPbbksJxIg'),
(3, 'Inception', 'A thief who steals corporate secrets through dream-sharing technology.', 'Sci-Fi', 148, '2010-07-16', 'English', 'PG-13', 'https://images.unsplash.com/photo-1536440136628-849c177e76a1', 'https://www.youtube.com/watch?v=YoHD9XEInc0'),
(4, 'Interstellar', 'A team of explorers travel through a wormhole in space to ensure humanity survival.', 'Sci-Fi', 169, '2014-11-07', 'English', 'PG-13', 'https://images.unsplash.com/photo-1451187580459-43490279c0fa', 'https://www.youtube.com/watch?v=zSWdZVtXT7E');

-- Shows
INSERT INTO shows (show_id, movie_id, hall_id, start_time, end_time, price_multiplier, status) VALUES
(1, 1, 1, '2026-09-01 14:30:00', '2026-09-01 17:31:00', 1.00, 'SCHEDULED');

-- Show Seats
INSERT INTO show_seats (show_seat_id, show_id, seat_id, status, price) VALUES
(1, 1, 1, 'AVAILABLE', 850.00), (2, 1, 2, 'AVAILABLE', 850.00), (3, 1, 3, 'AVAILABLE', 850.00), (4, 1, 4, 'AVAILABLE', 850.00),
(5, 1, 5, 'AVAILABLE', 1350.00), (6, 1, 6, 'AVAILABLE', 1350.00), (7, 1, 7, 'AVAILABLE', 1350.00), (8, 1, 8, 'AVAILABLE', 1350.00),
(9, 1, 9, 'AVAILABLE', 2100.00), (10, 1, 10, 'AVAILABLE', 2100.00), (11, 1, 11, 'AVAILABLE', 2100.00), (12, 1, 12, 'AVAILABLE', 2100.00);

-- Promotions (UC-06 Non-stackable flag)
INSERT INTO promotions (promo_id, promo_code, description, discount_type, discount_value, min_booking_amount, max_discount_amount, is_stackable, valid_from, valid_until, usage_limit) VALUES
(1, 'WELCOME20', '20% discount on your first CineVerse booking', 'PERCENTAGE', 20.00, 1000.00, 2000.00, FALSE, '2026-01-01 00:00:00', '2026-12-31 23:59:59', 500);

-- Streaming Catalog
INSERT INTO media_streams (stream_id, movie_id, stream_url, quality_options, drm_protected) VALUES
(1, 1, 'https://cdn.cineverse.com/streams/dune2/master.m3u8', 'Auto,1080p,720p,480p', TRUE);
