-- =====================================================================
-- DATABASE SCHEMA & SEED DATA: CineVerse Cinema & Stream
-- Technical Stack: Microsoft SQL Server / Spring Boot 3.x / Spring JDBC
-- =====================================================================

-- Fresh database only. No DROP statements; existing data is preserved.

-- 1. USERS, ROLES & PREFERENCES
CREATE TABLE users (
    user_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(120) NOT NULL,
    email NVARCHAR(100) NOT NULL UNIQUE,
    password_hash NVARCHAR(255) NOT NULL,
    role NVARCHAR(30) NOT NULL DEFAULT 'CUSTOMER',
    is_active BIT DEFAULT 1,
    created_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME2 DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users (email);
CREATE INDEX idx_users_role ON users (role);

CREATE TABLE customer_profiles (
    profile_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    phone_number NVARCHAR(25) NULL,
    preferred_genres NVARCHAR(255) NULL,
    created_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cust_profile_user FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE
);

CREATE TABLE customer_preferences (
    preference_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    user_id BIGINT NOT NULL,
    genre_name NVARCHAR(50) NOT NULL,
    created_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pref_user FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE,
    CONSTRAINT uk_user_genre UNIQUE (user_id, genre_name)
);

CREATE TABLE password_resets (
    reset_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    user_id BIGINT NOT NULL,
    otp_code NVARCHAR(10) NOT NULL,
    expiration_time DATETIME2 NOT NULL,
    is_used BIT DEFAULT 0,
    created_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pwd_reset_user FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE
);

CREATE INDEX idx_pwd_reset_lookup ON password_resets (user_id, otp_code, is_used);

-- 2. THEATRES, SCREEN HALLS & SEATS
CREATE TABLE theatres (
    theatre_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(120) NOT NULL,
    location NVARCHAR(255) NOT NULL,
    city NVARCHAR(100) NOT NULL,
    contact_number NVARCHAR(25) NOT NULL,
    total_halls INT DEFAULT 1,
    created_at DATETIME2 DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE screen_halls (
    hall_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    theatre_id BIGINT NOT NULL,
    hall_name NVARCHAR(80) NOT NULL,
    seating_capacity INT NOT NULL,
    total_rows INT NOT NULL DEFAULT 6,
    total_cols INT NOT NULL DEFAULT 16,
    screen_type NVARCHAR(50) DEFAULT 'IMAX Laser 3D',
    sound_system NVARCHAR(50) DEFAULT 'Dolby Atmos 7.1',
    is_active BIT DEFAULT 1,
    CONSTRAINT fk_hall_theatre FOREIGN KEY (theatre_id) REFERENCES theatres (theatre_id) ON DELETE CASCADE
);

CREATE TABLE seats (
    seat_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    hall_id BIGINT NOT NULL,
    seat_number NVARCHAR(10) NOT NULL,
    row_char NVARCHAR(2) NOT NULL,
    col_num INT NOT NULL,
    tier NVARCHAR(20) NOT NULL DEFAULT 'REGULAR',
    base_price DECIMAL(10,2) NOT NULL,
    CONSTRAINT fk_seat_hall FOREIGN KEY (hall_id) REFERENCES screen_halls (hall_id) ON DELETE CASCADE,
    CONSTRAINT uk_hall_seat UNIQUE (hall_id, seat_number)
);

-- 3. MOVIES & SHOWS
CREATE TABLE movies (
    movie_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    title NVARCHAR(200) NOT NULL,
    description NVARCHAR(MAX) NOT NULL,
    genre NVARCHAR(100) NOT NULL,
    duration_minutes INT NOT NULL,
    release_date DATE NOT NULL,
    language NVARCHAR(50) NOT NULL DEFAULT 'English',
    rating NVARCHAR(10) NOT NULL DEFAULT 'PG-13',
    poster_url NVARCHAR(500) NULL,
    backdrop_url NVARCHAR(500) NULL,
    trailer_url NVARCHAR(500) NULL,
    streamable BIT DEFAULT 0,
    popularity INT DEFAULT 85,
    created_at DATETIME2 DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_movies_genre ON movies (genre);
CREATE INDEX idx_movies_streamable ON movies (streamable);

CREATE TABLE shows (
    show_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    movie_id BIGINT NOT NULL,
    hall_id BIGINT NOT NULL,
    start_time DATETIME2 NOT NULL,
    end_time DATETIME2 NOT NULL,
    price_multiplier DECIMAL(4,2) DEFAULT 1.00,
    status NVARCHAR(20) DEFAULT 'SCHEDULED',
    CONSTRAINT fk_show_movie FOREIGN KEY (movie_id) REFERENCES movies (movie_id) ON DELETE CASCADE,
    CONSTRAINT fk_show_hall FOREIGN KEY (hall_id) REFERENCES screen_halls (hall_id) ON DELETE CASCADE
);

CREATE INDEX idx_shows_movie_time ON shows (movie_id, start_time);

CREATE TABLE show_seats (
    show_seat_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    show_id BIGINT NOT NULL,
    seat_id BIGINT NOT NULL,
    status NVARCHAR(20) DEFAULT 'AVAILABLE',
    price DECIMAL(10,2) NOT NULL,
    locked_at DATETIME2 NULL,
    CONSTRAINT fk_show_seats_show FOREIGN KEY (show_id) REFERENCES shows (show_id) ON DELETE CASCADE,
    CONSTRAINT fk_show_seats_seat FOREIGN KEY (seat_id) REFERENCES seats (seat_id) ON DELETE NO ACTION,
    CONSTRAINT uk_show_seat UNIQUE (show_id, seat_id)
);

CREATE TABLE seat_locks (
    lock_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    show_id BIGINT NOT NULL,
    seat_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    locked_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME2 NOT NULL,
    CONSTRAINT uk_active_lock UNIQUE (show_id, seat_id),
    CONSTRAINT fk_lock_show FOREIGN KEY (show_id) REFERENCES shows (show_id) ON DELETE CASCADE,
    CONSTRAINT fk_lock_seat FOREIGN KEY (seat_id) REFERENCES seats (seat_id) ON DELETE NO ACTION
);

-- 4. BOOKINGS, TICKETS, PAYMENTS & REFUNDS
CREATE TABLE bookings (
    booking_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    user_id BIGINT NOT NULL,
    show_id BIGINT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0.00,
    final_amount DECIMAL(10,2) NOT NULL,
    booking_status NVARCHAR(20) DEFAULT 'CONFIRMED',
    payment_method NVARCHAR(30) NOT NULL DEFAULT 'ONLINE_CARD',
    promo_code NVARCHAR(30) NULL,
    created_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_booking_user FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE,
    CONSTRAINT fk_booking_show FOREIGN KEY (show_id) REFERENCES shows (show_id) ON DELETE CASCADE
);

CREATE INDEX idx_bookings_user_show ON bookings (user_id, show_id);
CREATE INDEX idx_bookings_user_status ON bookings (user_id, booking_status);

CREATE TABLE tickets (
    ticket_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    show_seat_id BIGINT NOT NULL,
    qr_code_token NVARCHAR(100) NOT NULL UNIQUE,
    ticket_price DECIMAL(10,2) NOT NULL,
    status NVARCHAR(20) DEFAULT 'VALID',
    created_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ticket_booking FOREIGN KEY (booking_id) REFERENCES bookings (booking_id) ON DELETE CASCADE,
    CONSTRAINT fk_ticket_show_seat FOREIGN KEY (show_seat_id) REFERENCES show_seats (show_seat_id) ON DELETE NO ACTION
);

CREATE TABLE payments (
    payment_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    payment_method NVARCHAR(30) NOT NULL,
    status NVARCHAR(20) NOT NULL DEFAULT 'PENDING',
    slip_url NVARCHAR(500) NULL,
    slip_image_url NVARCHAR(500) NULL,
    amount DECIMAL(10,2) NOT NULL,
    transaction_reference NVARCHAR(100) NULL,
    verified_by_staff_id BIGINT NULL,
    verification_notes NVARCHAR(255) NULL,
    created_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
    verified_at DATETIME2 NULL,
    CONSTRAINT fk_payment_booking FOREIGN KEY (booking_id) REFERENCES bookings (booking_id) ON DELETE CASCADE,
    CONSTRAINT fk_payment_staff FOREIGN KEY (verified_by_staff_id) REFERENCES users (user_id) ON DELETE NO ACTION
);

CREATE INDEX idx_payments_status ON payments (status);

CREATE TABLE cancellations_refunds (
    cancellation_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    original_amount DECIMAL(10,2) NOT NULL,
    cancellation_fee DECIMAL(10,2) NOT NULL,
    refund_amount DECIMAL(10,2) NOT NULL,
    refund_status NVARCHAR(30) DEFAULT 'PROCESSED',
    refund_reason NVARCHAR(255) NULL,
    created_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_refund_booking FOREIGN KEY (booking_id) REFERENCES bookings (booking_id) ON DELETE CASCADE
);

-- 5. RECOMMENDATION & SIGNALS
CREATE TABLE watch_history (
    history_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    user_id BIGINT NOT NULL,
    movie_id BIGINT NOT NULL,
    progress_seconds INT DEFAULT 0,
    completed BIT DEFAULT 0,
    last_watched_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
    watched_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_wh_user FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE,
    CONSTRAINT fk_wh_movie FOREIGN KEY (movie_id) REFERENCES movies (movie_id) ON DELETE CASCADE
);

CREATE INDEX idx_watch_history_user_movie ON watch_history (user_id, movie_id);

CREATE TABLE watchlist (
    watchlist_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    user_id BIGINT NOT NULL,
    movie_id BIGINT NOT NULL,
    added_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_wl_user FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE,
    CONSTRAINT fk_wl_movie FOREIGN KEY (movie_id) REFERENCES movies (movie_id) ON DELETE CASCADE,
    CONSTRAINT uk_user_watchlist UNIQUE (user_id, movie_id)
);

CREATE TABLE watchlists (
    watchlist_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    user_id BIGINT NOT NULL,
    movie_id BIGINT NOT NULL,
    added_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_wls_user FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE,
    CONSTRAINT fk_wls_movie FOREIGN KEY (movie_id) REFERENCES movies (movie_id) ON DELETE CASCADE,
    CONSTRAINT uk_user_wls UNIQUE (user_id, movie_id)
);

CREATE TABLE ratings_reviews (
    review_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    user_id BIGINT NOT NULL,
    movie_id BIGINT NOT NULL,
    rating DECIMAL(3,1) NOT NULL,
    feedback_text NVARCHAR(MAX) NULL,
    review_text NVARCHAR(MAX) NULL,
    created_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_rev_user FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE,
    CONSTRAINT fk_rev_movie FOREIGN KEY (movie_id) REFERENCES movies (movie_id) ON DELETE CASCADE,
    CONSTRAINT uk_user_movie_review UNIQUE (user_id, movie_id)
);

CREATE TABLE media_streams (
    stream_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    movie_id BIGINT NOT NULL UNIQUE,
    stream_url NVARCHAR(500) NOT NULL,
    quality_options NVARCHAR(100) DEFAULT 'Auto,1080p,720p,480p',
    drm_protected BIT DEFAULT 1,
    created_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_stream_movie FOREIGN KEY (movie_id) REFERENCES movies (movie_id) ON DELETE CASCADE
);

CREATE TABLE downloads (
    download_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    user_id BIGINT NOT NULL,
    movie_id BIGINT NOT NULL,
    quality_tier NVARCHAR(20) NOT NULL DEFAULT '1080p',
    downloaded_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_dl_user FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE,
    CONSTRAINT fk_dl_movie FOREIGN KEY (movie_id) REFERENCES movies (movie_id) ON DELETE CASCADE
);

CREATE TABLE promotions (
    promo_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    promo_code NVARCHAR(30) NOT NULL UNIQUE,
    description NVARCHAR(255) NULL,
    discount_type NVARCHAR(20) NOT NULL,
    discount_value DECIMAL(10,2) NOT NULL,
    min_booking_amount DECIMAL(10,2) DEFAULT 0.00,
    max_discount_amount DECIMAL(10,2) NULL,
    is_stackable BIT DEFAULT 0,
    valid_from DATETIME2 NOT NULL,
    valid_until DATETIME2 NOT NULL,
    usage_limit INT DEFAULT 1000,
    usage_count INT DEFAULT 0,
    is_active BIT DEFAULT 1,
    created_at DATETIME2 DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================================
-- SEED DATA
-- =====================================================================

SET IDENTITY_INSERT users ON;
INSERT INTO users (user_id, name, email, password_hash, role) VALUES
(1, 'John Doe', 'john@example.com', '$2a$10$wE99h5Lpndq4d2cRzDqF4.y9g8oN4YJgT6vG3oX8u1Vf4Gf5Hk7Ki', 'CUSTOMER'),
(2, 'Sarah Jenkins', 'sarah.mgr@cinema.com', '$2a$10$wE99h5Lpndq4d2cRzDqF4.y9g8oN4YJgT6vG3oX8u1Vf4Gf5Hk7Ki', 'THEATRE_MANAGER'),
(3, 'Bob Cashier', 'bob.staff@cinema.com', '$2a$10$wE99h5Lpndq4d2cRzDqF4.y9g8oN4YJgT6vG3oX8u1Vf4Gf5Hk7Ki', 'TICKET_STAFF'),
(4, 'Alice Ops', 'alice.ops@cinema.com', '$2a$10$wE99h5Lpndq4d2cRzDqF4.y9g8oN4YJgT6vG3oX8u1Vf4Gf5Hk7Ki', 'OPS_STAFF');
SET IDENTITY_INSERT users OFF;

SET IDENTITY_INSERT customer_profiles ON;
INSERT INTO customer_profiles (profile_id, user_id, phone_number, preferred_genres) VALUES
(1, 1, '+94771234567', 'Sci-Fi,Action,Drama');
SET IDENTITY_INSERT customer_profiles OFF;

INSERT INTO customer_preferences (user_id, genre_name) VALUES
(1, 'Sci-Fi'), (1, 'Action'), (1, 'Drama');

SET IDENTITY_INSERT theatres ON;
INSERT INTO theatres (theatre_id, name, location, city, contact_number, total_halls) VALUES
(1, 'CineVerse IMAX Grand', '100 Galle Road, Colombo 03', 'Colombo', '+94112345678', 2),
(2, 'CineVerse Scope Dolby', '45 Ward Place, Colombo 07', 'Colombo', '+94117654321', 1);
SET IDENTITY_INSERT theatres OFF;

SET IDENTITY_INSERT screen_halls ON;
INSERT INTO screen_halls (hall_id, theatre_id, hall_name, seating_capacity, total_rows, total_cols, screen_type) VALUES
(1, 1, 'Hall 1 — IMAX Laser', 12, 3, 4, 'IMAX Laser 3D'),
(2, 1, 'Hall 2 — Dolby Atmos', 12, 3, 4, 'Dolby Atmos'),
(3, 2, 'Screen Luxe 1', 12, 3, 4, '4K RealD 3D');
SET IDENTITY_INSERT screen_halls OFF;

SET IDENTITY_INSERT seats ON;
INSERT INTO seats (seat_id, hall_id, seat_number, row_char, col_num, tier, base_price) VALUES
(1, 1, 'A1', 'A', 1, 'REGULAR', 850.00), (2, 1, 'A2', 'A', 2, 'REGULAR', 850.00),
(3, 1, 'A3', 'A', 3, 'REGULAR', 850.00), (4, 1, 'A4', 'A', 4, 'REGULAR', 850.00),
(5, 1, 'B1', 'B', 1, 'PREMIUM', 1350.00), (6, 1, 'B2', 'B', 2, 'PREMIUM', 1350.00),
(7, 1, 'B3', 'B', 3, 'PREMIUM', 1350.00), (8, 1, 'B4', 'B', 4, 'PREMIUM', 1350.00),
(9, 1, 'C1', 'C', 1, 'VIP', 2100.00), (10, 1, 'C2', 'C', 2, 'VIP', 2100.00),
(11, 1, 'C3', 'C', 3, 'VIP', 2100.00), (12, 1, 'C4', 'C', 4, 'VIP', 2100.00);
SET IDENTITY_INSERT seats OFF;

SET IDENTITY_INSERT movies ON;
INSERT INTO movies (movie_id, title, description, genre, duration_minutes, release_date, language, rating, poster_url, backdrop_url, trailer_url, streamable, popularity) VALUES
(1, 'Dune: Part Two', 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.', 'Sci-Fi', 166, '2024-03-01', 'English', 'PG-13', 'https://images.unsplash.com/photo-1534447677768-be436bb09401', 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5', 'https://www.youtube.com/watch?v=Way9Dexny3w', 1, 99),
(2, 'Oppenheimer', 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.', 'Drama', 180, '2023-07-21', 'English', 'R', 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1', 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0', 'https://www.youtube.com/watch?v=uYPbbksJxIg', 1, 97),
(3, 'Inception', 'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea.', 'Sci-Fi', 148, '2010-07-16', 'English', 'PG-13', 'https://images.unsplash.com/photo-1536440136628-849c177e76a1', 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23', 'https://www.youtube.com/watch?v=YoHD9XEInc0', 1, 95),
(4, 'Interstellar', 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity survival.', 'Sci-Fi', 169, '2014-11-07', 'English', 'PG-13', 'https://images.unsplash.com/photo-1451187580459-43490279c0fa', 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa', 'https://www.youtube.com/watch?v=zSWdZVtXT7E', 1, 96),
(5, 'Spider-Man: Across the Spider-Verse', 'Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People.', 'Action', 140, '2023-06-02', 'English', 'PG', 'https://images.unsplash.com/photo-1635805737707-575885ab0820', 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f', 'https://www.youtube.com/watch?v=cqGjhVJWtEg', 1, 94),
(6, 'Avatar: The Way of Water', 'Jake Sully lives with his newfound family on Pandora before a familiar threat returns.', 'Action', 192, '2022-12-16', 'English', 'PG-13', 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e', 'https://www.youtube.com/watch?v=d9MyW72ELq0', 1, 91);
SET IDENTITY_INSERT movies OFF;

SET IDENTITY_INSERT shows ON;
INSERT INTO shows (show_id, movie_id, hall_id, start_time, end_time, price_multiplier, status) VALUES
(1, 1, 1, DATEADD(hour,14,CAST(CAST(DATEADD(day,1,CURRENT_TIMESTAMP) AS DATE) AS DATETIME2)), DATEADD(hour,18,CAST(CAST(DATEADD(day,1,CURRENT_TIMESTAMP) AS DATE) AS DATETIME2)), 1.00, 'SCHEDULED'),
(2, 1, 1, DATEADD(hour,19,CAST(CAST(DATEADD(day,1,CURRENT_TIMESTAMP) AS DATE) AS DATETIME2)), DATEADD(hour,23,CAST(CAST(DATEADD(day,1,CURRENT_TIMESTAMP) AS DATE) AS DATETIME2)), 1.25, 'SCHEDULED'),
(3, 2, 2, DATEADD(hour,19,CAST(CAST(DATEADD(day,1,CURRENT_TIMESTAMP) AS DATE) AS DATETIME2)), DATEADD(hour,23,CAST(CAST(DATEADD(day,1,CURRENT_TIMESTAMP) AS DATE) AS DATETIME2)), 1.15, 'SCHEDULED');
SET IDENTITY_INSERT shows OFF;

SET IDENTITY_INSERT show_seats ON;
INSERT INTO show_seats (show_seat_id, show_id, seat_id, status, price) VALUES
(1, 1, 1, 'AVAILABLE', 850.00), (2, 1, 2, 'AVAILABLE', 850.00), (3, 1, 3, 'AVAILABLE', 850.00), (4, 1, 4, 'AVAILABLE', 850.00),
(5, 1, 5, 'AVAILABLE', 1350.00), (6, 1, 6, 'AVAILABLE', 1350.00), (7, 1, 7, 'AVAILABLE', 1350.00), (8, 1, 8, 'AVAILABLE', 1350.00),
(9, 1, 9, 'AVAILABLE', 2100.00), (10, 1, 10, 'AVAILABLE', 2100.00), (11, 1, 11, 'AVAILABLE', 2100.00), (12, 1, 12, 'AVAILABLE', 2100.00);
SET IDENTITY_INSERT show_seats OFF;

SET IDENTITY_INSERT promotions ON;
INSERT INTO promotions (promo_id, promo_code, description, discount_type, discount_value, min_booking_amount, max_discount_amount, is_stackable, valid_from, valid_until, usage_limit) VALUES
(1, 'WELCOME20', '20% discount on your first CineVerse booking', 'PERCENTAGE', 20.00, 1000.00, 2000.00, 0, '2026-01-01 00:00:00', '2026-12-31 23:59:59', 500);
SET IDENTITY_INSERT promotions OFF;

SET IDENTITY_INSERT media_streams ON;
INSERT INTO media_streams (stream_id, movie_id, stream_url, quality_options, drm_protected) VALUES
(1, 1, 'https://cdn.cineverse.com/streams/dune2/master.m3u8', 'Auto,1080p,720p,480p', 1);
SET IDENTITY_INSERT media_streams OFF;

-- Customer history, reviews, payments and bookings start empty.

INSERT INTO seats(hall_id,seat_number,row_char,col_num,tier,base_price)
SELECT h.hall_id,s.seat_number,s.row_char,s.col_num,s.tier,s.base_price FROM screen_halls h CROSS JOIN seats s WHERE h.hall_id IN(2,3) AND s.hall_id=1;
INSERT INTO show_seats(show_id,seat_id,status,price)
SELECT sh.show_id,s.seat_id,'AVAILABLE',s.base_price*sh.price_multiplier FROM shows sh JOIN seats s ON s.hall_id=sh.hall_id
WHERE NOT EXISTS(SELECT 1 FROM show_seats ss WHERE ss.show_id=sh.show_id AND ss.seat_id=s.seat_id);
