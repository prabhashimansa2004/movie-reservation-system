-- =====================================================================
-- DATABASE SCHEMA: CineVerse Cinema & Stream
-- Technical Stack: MySQL 8.0+ / Spring Boot 3.x / Spring JDBC (JdbcTemplate)
-- Persistence Layer: Pure Raw SQL (NO JPA, NO Hibernate, NO @Entity)
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `movie_reservation_db` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `movie_reservation_db`;

-- Drop tables in reverse dependency order
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `cancellations_refunds`;
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `password_resets`;
DROP TABLE IF EXISTS `downloads`;
DROP TABLE IF EXISTS `tickets`;
DROP TABLE IF EXISTS `bookings`;
DROP TABLE IF EXISTS `seat_locks`;
DROP TABLE IF EXISTS `show_seats`;
DROP TABLE IF EXISTS `shows`;
DROP TABLE IF EXISTS `seats`;
DROP TABLE IF EXISTS `screen_halls`;
DROP TABLE IF EXISTS `theatres`;
DROP TABLE IF EXISTS `watch_history`;
DROP TABLE IF EXISTS `watchlist`;
DROP TABLE IF EXISTS `watchlists`;
DROP TABLE IF EXISTS `media_streams`;
DROP TABLE IF EXISTS `ratings_reviews`;
DROP TABLE IF EXISTS `promotions`;
DROP TABLE IF EXISTS `customer_preferences`;
DROP TABLE IF EXISTS `customer_profiles`;
DROP TABLE IF EXISTS `movies`;
DROP TABLE IF EXISTS `users`;
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================================
-- 1. USERS, ROLES & PREFERENCES (STRICT 4 ROLES)
-- =====================================================================

CREATE TABLE `users` (
    `user_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(120) NOT NULL,
    `email` VARCHAR(100) NOT NULL UNIQUE,
    `password_hash` VARCHAR(255) NOT NULL COMMENT 'BCrypt hashed password',
    `role` ENUM('CUSTOMER', 'THEATRE_MANAGER', 'TICKET_STAFF', 'OPS_STAFF') NOT NULL DEFAULT 'CUSTOMER',
    `is_active` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE INDEX `idx_users_email` ON `users` (`email`);
CREATE INDEX `idx_users_role` ON `users` (`role`);

CREATE TABLE `customer_profiles` (
    `profile_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `user_id` BIGINT NOT NULL UNIQUE,
    `phone_number` VARCHAR(25) NULL,
    `preferred_genres` VARCHAR(255) NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_cust_profile_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE INDEX `idx_cust_profile_user` ON `customer_profiles` (`user_id`);

-- Customer Explicit Preferences Table for Recommendation Engine
CREATE TABLE `customer_preferences` (
    `preference_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `user_id` BIGINT NOT NULL,
    `genre_name` VARCHAR(50) NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_pref_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
    UNIQUE KEY `uk_user_genre` (`user_id`, `genre_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE INDEX `idx_cust_pref_user_genre` ON `customer_preferences` (`user_id`, `genre_name`);

-- Password Resets & OTP Codes
CREATE TABLE `password_resets` (
    `reset_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `user_id` BIGINT NOT NULL,
    `otp_code` VARCHAR(10) NOT NULL,
    `expiration_time` TIMESTAMP NOT NULL,
    `is_used` BOOLEAN DEFAULT FALSE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_pwd_reset_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE INDEX `idx_pwd_reset_lookup` ON `password_resets` (`user_id`, `otp_code`, `is_used`);

-- =====================================================================
-- 2. THEATRES, SCREEN HALLS & REALISTIC CINEMA SEATS
-- =====================================================================

CREATE TABLE `theatres` (
    `theatre_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(120) NOT NULL,
    `location` VARCHAR(255) NOT NULL,
    `city` VARCHAR(100) NOT NULL,
    `contact_number` VARCHAR(25) NOT NULL,
    `total_halls` INT DEFAULT 1,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `screen_halls` (
    `hall_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `theatre_id` BIGINT NOT NULL,
    `hall_name` VARCHAR(80) NOT NULL,
    `seating_capacity` INT NOT NULL,
    `total_rows` INT NOT NULL DEFAULT 6,
    `total_cols` INT NOT NULL DEFAULT 16,
    `screen_type` VARCHAR(50) DEFAULT 'IMAX Laser 3D',
    `sound_system` VARCHAR(50) DEFAULT 'Dolby Atmos 7.1',
    `is_active` BOOLEAN DEFAULT TRUE,
    CONSTRAINT `fk_hall_theatre` FOREIGN KEY (`theatre_id`) REFERENCES `theatres` (`theatre_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `seats` (
    `seat_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `hall_id` BIGINT NOT NULL,
    `seat_number` VARCHAR(10) NOT NULL,
    `row_char` VARCHAR(2) NOT NULL,
    `col_num` INT NOT NULL,
    `tier` ENUM('REGULAR', 'PREMIUM', 'VIP') NOT NULL DEFAULT 'REGULAR',
    `base_price` DECIMAL(10,2) NOT NULL,
    CONSTRAINT `fk_seat_hall` FOREIGN KEY (`hall_id`) REFERENCES `screen_halls` (`hall_id`) ON DELETE CASCADE,
    UNIQUE KEY `uk_hall_seat` (`hall_id`, `seat_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================================
-- 3. MOVIES & SHOWTIME SCHEDULING
-- =====================================================================

CREATE TABLE `movies` (
    `movie_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(200) NOT NULL,
    `description` TEXT NOT NULL,
    `genre` VARCHAR(100) NOT NULL,
    `duration_minutes` INT NOT NULL,
    `release_date` DATE NOT NULL,
    `language` VARCHAR(50) NOT NULL DEFAULT 'English',
    `rating` VARCHAR(10) NOT NULL DEFAULT 'PG-13',
    `poster_url` VARCHAR(500) NULL,
    `backdrop_url` VARCHAR(500) NULL,
    `trailer_url` VARCHAR(500) NULL,
    `streamable` BOOLEAN DEFAULT FALSE,
    `popularity` INT DEFAULT 85,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE INDEX `idx_movies_genre` ON `movies` (`genre`);
CREATE INDEX `idx_movies_streamable` ON `movies` (`streamable`);

CREATE TABLE `shows` (
    `show_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `movie_id` BIGINT NOT NULL,
    `hall_id` BIGINT NOT NULL,
    `start_time` DATETIME NOT NULL,
    `end_time` DATETIME NOT NULL,
    `price_multiplier` DECIMAL(4,2) DEFAULT 1.00,
    `status` ENUM('SCHEDULED', 'HOUSEFULL', 'CANCELLED', 'COMPLETED') DEFAULT 'SCHEDULED',
    CONSTRAINT `fk_show_movie` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`movie_id`) ON DELETE CASCADE,
    CONSTRAINT `fk_show_hall` FOREIGN KEY (`hall_id`) REFERENCES `screen_halls` (`hall_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE INDEX `idx_shows_movie_time` ON `shows` (`movie_id`, `start_time`);

CREATE TABLE `show_seats` (
    `show_seat_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `show_id` BIGINT NOT NULL,
    `seat_id` BIGINT NOT NULL,
    `status` ENUM('AVAILABLE', 'LOCKED', 'RESERVED', 'MAINTENANCE') DEFAULT 'AVAILABLE',
    `price` DECIMAL(10,2) NOT NULL,
    `locked_at` TIMESTAMP NULL,
    CONSTRAINT `fk_show_seats_show` FOREIGN KEY (`show_id`) REFERENCES `shows` (`show_id`) ON DELETE CASCADE,
    CONSTRAINT `fk_show_seats_seat` FOREIGN KEY (`seat_id`) REFERENCES `seats` (`seat_id`) ON DELETE CASCADE,
    UNIQUE KEY `uk_show_seat` (`show_id`, `seat_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `seat_locks` (
    `lock_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `show_id` BIGINT NOT NULL,
    `seat_id` BIGINT NOT NULL,
    `user_id` BIGINT NOT NULL,
    `locked_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `expires_at` TIMESTAMP NOT NULL,
    UNIQUE KEY `uk_active_lock` (`show_id`, `seat_id`),
    CONSTRAINT `fk_lock_show` FOREIGN KEY (`show_id`) REFERENCES `shows` (`show_id`) ON DELETE CASCADE,
    CONSTRAINT `fk_lock_seat` FOREIGN KEY (`seat_id`) REFERENCES `seats` (`seat_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================================
-- 4. BOOKINGS, TICKETS, PAYMENTS & DYNAMIC REFUNDS
-- =====================================================================

CREATE TABLE `bookings` (
    `booking_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `user_id` BIGINT NOT NULL,
    `show_id` BIGINT NOT NULL,
    `total_amount` DECIMAL(10,2) NOT NULL,
    `discount_amount` DECIMAL(10,2) DEFAULT 0.00,
    `final_amount` DECIMAL(10,2) NOT NULL,
    `booking_status` ENUM('CONFIRMED', 'PENDING', 'CANCELLED', 'FAILED') DEFAULT 'CONFIRMED',
    `payment_method` ENUM('ONLINE_CARD', 'BANK_TRANSFER') NOT NULL DEFAULT 'ONLINE_CARD',
    `promo_code` VARCHAR(30) NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_booking_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
    CONSTRAINT `fk_booking_show` FOREIGN KEY (`show_id`) REFERENCES `shows` (`show_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Signal Tracking Index for User Bookings
CREATE INDEX `idx_bookings_user_show` ON `bookings` (`user_id`, `show_id`);
CREATE INDEX `idx_bookings_user_status` ON `bookings` (`user_id`, `booking_status`);

CREATE TABLE `tickets` (
    `ticket_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `booking_id` BIGINT NOT NULL,
    `show_seat_id` BIGINT NOT NULL,
    `qr_code_token` VARCHAR(100) NOT NULL UNIQUE,
    `ticket_price` DECIMAL(10,2) NOT NULL,
    `status` ENUM('VALID', 'USED', 'CANCELLED') DEFAULT 'VALID',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_ticket_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`booking_id`) ON DELETE CASCADE,
    CONSTRAINT `fk_ticket_show_seat` FOREIGN KEY (`show_seat_id`) REFERENCES `show_seats` (`show_seat_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `payments` (
    `payment_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `booking_id` BIGINT NOT NULL,
    `payment_method` ENUM('ONLINE_CARD', 'BANK_TRANSFER') NOT NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `slip_url` VARCHAR(500) NULL,
    `slip_image_url` VARCHAR(500) NULL,
    `amount` DECIMAL(10,2) NOT NULL,
    `transaction_reference` VARCHAR(100) NULL,
    `verified_by_staff_id` BIGINT NULL,
    `verification_notes` VARCHAR(255) NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `verified_at` TIMESTAMP NULL,
    CONSTRAINT `fk_payment_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`booking_id`) ON DELETE CASCADE,
    CONSTRAINT `fk_payment_staff` FOREIGN KEY (`verified_by_staff_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE INDEX `idx_payments_status` ON `payments` (`status`);

CREATE TABLE `cancellations_refunds` (
    `cancellation_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `booking_id` BIGINT NOT NULL,
    `original_amount` DECIMAL(10,2) NOT NULL,
    `cancellation_fee` DECIMAL(10,2) NOT NULL,
    `refund_amount` DECIMAL(10,2) NOT NULL,
    `refund_status` ENUM('PROCESSED', 'PENDING_BANK', 'NON_REFUNDABLE') DEFAULT 'PROCESSED',
    `refund_reason` VARCHAR(255) NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_refund_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`booking_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================================
-- 5. RECOMMENDATION ENGINE SIGNAL TRACKING TABLES
-- =====================================================================

-- Signal 1: Watch History with Completion Rate & Progress
CREATE TABLE `watch_history` (
    `history_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `user_id` BIGINT NOT NULL,
    `movie_id` BIGINT NOT NULL,
    `progress_seconds` INT DEFAULT 0,
    `completed` BOOLEAN DEFAULT FALSE,
    `last_watched_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `watched_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_wh_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
    CONSTRAINT `fk_wh_movie` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`movie_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Composite Index for Sub-second Recommendation Query Performance
CREATE INDEX `idx_watch_history_user_movie` ON `watch_history` (`user_id`, `movie_id`);
CREATE INDEX `idx_watch_history_user_completed` ON `watch_history` (`user_id`, `completed`, `last_watched_at`);

-- Signal 2: Watchlist / "Watch Later"
CREATE TABLE `watchlist` (
    `watchlist_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `user_id` BIGINT NOT NULL,
    `movie_id` BIGINT NOT NULL,
    `added_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_wl_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
    CONSTRAINT `fk_wl_movie` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`movie_id`) ON DELETE CASCADE,
    UNIQUE KEY `uk_user_watchlist` (`user_id`, `movie_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Composite Index for Fast Lookups
CREATE INDEX `idx_watchlist_user_movie` ON `watchlist` (`user_id`, `movie_id`);

-- Compatibility view/table for watchlists
CREATE TABLE `watchlists` (
    `watchlist_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `user_id` BIGINT NOT NULL,
    `movie_id` BIGINT NOT NULL,
    `added_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_wls_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
    CONSTRAINT `fk_wls_movie` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`movie_id`) ON DELETE CASCADE,
    UNIQUE KEY `uk_user_wls` (`user_id`, `movie_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Signal 3: Customer Ratings (1-5 stars) & Written Feedback
CREATE TABLE `ratings_reviews` (
    `review_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `user_id` BIGINT NOT NULL,
    `movie_id` BIGINT NOT NULL,
    `rating` DECIMAL(3,1) NOT NULL COMMENT '1.0 to 5.0 stars',
    `feedback_text` TEXT NULL,
    `review_text` TEXT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_rev_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
    CONSTRAINT `fk_rev_movie` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`movie_id`) ON DELETE CASCADE,
    UNIQUE KEY `uk_user_movie_review` (`user_id`, `movie_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Composite Indexes for Sub-second Rating Aggregation & Filtering
CREATE INDEX `idx_ratings_reviews_user_movie` ON `ratings_reviews` (`user_id`, `movie_id`);
CREATE INDEX `idx_ratings_user_rating` ON `ratings_reviews` (`user_id`, `rating`);

CREATE TABLE `media_streams` (
    `stream_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `movie_id` BIGINT NOT NULL UNIQUE,
    `stream_url` VARCHAR(500) NOT NULL,
    `quality_options` VARCHAR(100) DEFAULT 'Auto,1080p,720p,480p',
    `drm_protected` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_stream_movie` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`movie_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `downloads` (
    `download_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `user_id` BIGINT NOT NULL,
    `movie_id` BIGINT NOT NULL,
    `quality_tier` VARCHAR(20) NOT NULL DEFAULT '1080p',
    `downloaded_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_dl_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
    CONSTRAINT `fk_dl_movie` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`movie_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `promotions` (
    `promo_id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `promo_code` VARCHAR(30) NOT NULL UNIQUE,
    `description` VARCHAR(255) NULL,
    `discount_type` ENUM('PERCENTAGE', 'FIXED_AMOUNT') NOT NULL,
    `discount_value` DECIMAL(10,2) NOT NULL,
    `min_booking_amount` DECIMAL(10,2) DEFAULT 0.00,
    `max_discount_amount` DECIMAL(10,2) NULL,
    `is_stackable` BOOLEAN DEFAULT FALSE,
    `valid_from` DATETIME NOT NULL,
    `valid_until` DATETIME NOT NULL,
    `usage_limit` INT DEFAULT 1000,
    `usage_count` INT DEFAULT 0,
    `is_active` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================================
-- SEED DATA: PRODUCTION SAMPLE DATA (REAL MOVIES & SIGNALS)
-- =====================================================================

INSERT INTO `users` (`user_id`, `name`, `email`, `password_hash`, `role`) VALUES
(1, 'John Doe', 'john@example.com', '$2a$10$wE99h5Lpndq4d2cRzDqF4.y9g8oN4YJgT6vG3oX8u1Vf4Gf5Hk7Ki', 'CUSTOMER'),
(2, 'Sarah Jenkins', 'sarah.mgr@cinema.com', '$2a$10$wE99h5Lpndq4d2cRzDqF4.y9g8oN4YJgT6vG3oX8u1Vf4Gf5Hk7Ki', 'THEATRE_MANAGER'),
(3, 'Bob Cashier', 'bob.staff@cinema.com', '$2a$10$wE99h5Lpndq4d2cRzDqF4.y9g8oN4YJgT6vG3oX8u1Vf4Gf5Hk7Ki', 'TICKET_STAFF'),
(4, 'Alice Ops', 'alice.ops@cinema.com', '$2a$10$wE99h5Lpndq4d2cRzDqF4.y9g8oN4YJgT6vG3oX8u1Vf4Gf5Hk7Ki', 'OPS_STAFF');

INSERT INTO `customer_profiles` (`profile_id`, `user_id`, `phone_number`, `preferred_genres`) VALUES
(1, 1, '+94771234567', 'Sci-Fi,Action,Drama');

INSERT INTO `customer_preferences` (`user_id`, `genre_name`) VALUES
(1, 'Sci-Fi'),
(1, 'Action'),
(1, 'Drama');

INSERT INTO `theatres` (`theatre_id`, `name`, `location`, `city`, `contact_number`, `total_halls`) VALUES
(1, 'CineVerse IMAX Grand', '100 Galle Road, Colombo 03', 'Colombo', '+94112345678', 2),
(2, 'CineVerse Scope Dolby', '45 Ward Place, Colombo 07', 'Colombo', '+94117654321', 1);

INSERT INTO `screen_halls` (`hall_id`, `theatre_id`, `hall_name`, `seating_capacity`, `total_rows`, `total_cols`, `screen_type`) VALUES
(1, 1, 'Hall 1 — IMAX Laser', 12, 3, 4, 'IMAX Laser 3D'),
(2, 1, 'Hall 2 — Dolby Atmos', 12, 3, 4, 'Dolby Atmos'),
(3, 2, 'Screen Luxe 1', 12, 3, 4, '4K RealD 3D');

INSERT INTO `seats` (`seat_id`, `hall_id`, `seat_number`, `row_char`, `col_num`, `tier`, `base_price`) VALUES
(1, 1, 'A1', 'A', 1, 'REGULAR', 850.00), (2, 1, 'A2', 'A', 2, 'REGULAR', 850.00),
(3, 1, 'A3', 'A', 3, 'REGULAR', 850.00), (4, 1, 'A4', 'A', 4, 'REGULAR', 850.00),
(5, 1, 'B1', 'B', 1, 'PREMIUM', 1350.00), (6, 1, 'B2', 'B', 2, 'PREMIUM', 1350.00),
(7, 1, 'B3', 'B', 3, 'PREMIUM', 1350.00), (8, 1, 'B4', 'B', 4, 'PREMIUM', 1350.00),
(9, 1, 'C1', 'C', 1, 'VIP', 2100.00), (10, 1, 'C2', 'C', 2, 'VIP', 2100.00),
(11, 1, 'C3', 'C', 3, 'VIP', 2100.00), (12, 1, 'C4', 'C', 4, 'VIP', 2100.00);

-- Real Blockbuster Movies
INSERT INTO `movies` (`movie_id`, `title`, `description`, `genre`, `duration_minutes`, `release_date`, `language`, `rating`, `poster_url`, `backdrop_url`, `trailer_url`, `streamable`, `popularity`) VALUES
(1, 'Dune: Part Two', 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.', 'Sci-Fi', 166, '2024-03-01', 'English', 'PG-13', 'https://images.unsplash.com/photo-1534447677768-be436bb09401', 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5', 'https://www.youtube.com/watch?v=Way9Dexny3w', TRUE, 99),
(2, 'Oppenheimer', 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.', 'Drama', 180, '2023-07-21', 'English', 'R', 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1', 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0', 'https://www.youtube.com/watch?v=uYPbbksJxIg', TRUE, 97),
(3, 'Inception', 'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea.', 'Sci-Fi', 148, '2010-07-16', 'English', 'PG-13', 'https://images.unsplash.com/photo-1536440136628-849c177e76a1', 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23', 'https://www.youtube.com/watch?v=YoHD9XEInc0', TRUE, 95),
(4, 'Interstellar', 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity survival.', 'Sci-Fi', 169, '2014-11-07', 'English', 'PG-13', 'https://images.unsplash.com/photo-1451187580459-43490279c0fa', 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa', 'https://www.youtube.com/watch?v=zSWdZVtXT7E', TRUE, 96),
(5, 'Spider-Man: Across the Spider-Verse', 'Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People.', 'Action', 140, '2023-06-02', 'English', 'PG', 'https://images.unsplash.com/photo-1635805737707-575885ab0820', 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f', 'https://www.youtube.com/watch?v=cqGjhVJWtEg', TRUE, 94),
(6, 'Avatar: The Way of Water', 'Jake Sully lives with his newfound family on Pandora before a familiar threat returns.', 'Action', 192, '2022-12-16', 'English', 'PG-13', 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e', 'https://www.youtube.com/watch?v=d9MyW72ELq0', TRUE, 91);

INSERT INTO `shows` (`show_id`, `movie_id`, `hall_id`, `start_time`, `end_time`, `price_multiplier`, `status`) VALUES
(1, 1, 1, '2026-09-01 14:30:00', '2026-09-01 17:31:00', 1.00, 'SCHEDULED'),
(2, 1, 1, '2026-09-01 18:45:00', '2026-09-01 21:46:00', 1.25, 'SCHEDULED'),
(3, 2, 2, '2026-09-01 19:00:00', '2026-09-01 22:15:00', 1.15, 'SCHEDULED');

INSERT INTO `show_seats` (`show_seat_id`, `show_id`, `seat_id`, `status`, `price`) VALUES
(1, 1, 1, 'AVAILABLE', 850.00), (2, 1, 2, 'AVAILABLE', 850.00), (3, 1, 3, 'AVAILABLE', 850.00), (4, 1, 4, 'AVAILABLE', 850.00),
(5, 1, 5, 'AVAILABLE', 1350.00), (6, 1, 6, 'AVAILABLE', 1350.00), (7, 1, 7, 'AVAILABLE', 1350.00), (8, 1, 8, 'AVAILABLE', 1350.00),
(9, 1, 9, 'AVAILABLE', 2100.00), (10, 1, 10, 'AVAILABLE', 2100.00), (11, 1, 11, 'AVAILABLE', 2100.00), (12, 1, 12, 'AVAILABLE', 2100.00);

-- Signal 4: Bookings seed for User 1
INSERT INTO `bookings` (`booking_id`, `user_id`, `show_id`, `total_amount`, `discount_amount`, `final_amount`, `booking_status`) VALUES
(104, 1, 1, 4200.00, 0.00, 4200.00, 'CONFIRMED');

INSERT INTO `promotions` (`promo_id`, `promo_code`, `description`, `discount_type`, `discount_value`, `min_booking_amount`, `max_discount_amount`, `is_stackable`, `valid_from`, `valid_until`, `usage_limit`) VALUES
(1, 'WELCOME20', '20% discount on your first CineVerse booking', 'PERCENTAGE', 20.00, 1000.00, 2000.00, FALSE, '2026-01-01 00:00:00', '2026-12-31 23:59:59', 500);

INSERT INTO `media_streams` (`stream_id`, `movie_id`, `stream_url`, `quality_options`, `drm_protected`) VALUES
(1, 1, 'https://cdn.cineverse.com/streams/dune2/master.m3u8', 'Auto,1080p,720p,480p', TRUE);

-- Seed Signal 1: Watch History for User 1 (John Doe)
INSERT INTO `watch_history` (`user_id`, `movie_id`, `progress_seconds`, `completed`, `watched_at`) VALUES
(1, 1, 9960, TRUE, '2026-09-12 20:15:00'),
(1, 4, 8500, TRUE, '2026-09-10 18:30:00');

-- Seed Signal 2: Watchlist for User 1
INSERT INTO `watchlist` (`user_id`, `movie_id`) VALUES
(1, 3),
(1, 6);

INSERT INTO `watchlists` (`user_id`, `movie_id`) VALUES
(1, 3),
(1, 6);

-- Seed Signal 3: Ratings and Reviews for User 1
INSERT INTO `ratings_reviews` (`user_id`, `movie_id`, `rating`, `feedback_text`, `review_text`) VALUES
(1, 1, 5.0, 'Masterpiece of modern cinema! Unbelievable sound design.', 'Masterpiece of modern cinema! Unbelievable sound design.'),
(1, 4, 5.0, 'Emotional sci-fi at its best with peak Zimmer score.', 'Emotional sci-fi at its best with peak Zimmer score.');
