-- Additive, repeatable SQL Server upgrade. Never deletes existing records.
IF COL_LENGTH('customer_profiles', 'city') IS NULL ALTER TABLE customer_profiles ADD city NVARCHAR(120) NOT NULL DEFAULT '';
IF COL_LENGTH('ratings_reviews', 'review_title') IS NULL ALTER TABLE ratings_reviews ADD review_title NVARCHAR(200) NOT NULL DEFAULT '';
IF COL_LENGTH('ratings_reviews', 'updated_at') IS NULL ALTER TABLE ratings_reviews ADD updated_at DATETIME2 NULL;
IF COL_LENGTH('seats', 'status') IS NULL ALTER TABLE seats ADD status NVARCHAR(20) NOT NULL DEFAULT 'AVAILABLE';
IF COL_LENGTH('promotions', 'banner') IS NULL ALTER TABLE promotions ADD banner BIT NOT NULL DEFAULT 0;
IF COL_LENGTH('movies', 'director') IS NULL ALTER TABLE movies ADD director NVARCHAR(200) NOT NULL DEFAULT '';
IF COL_LENGTH('movies', 'cast_names') IS NULL ALTER TABLE movies ADD cast_names NVARCHAR(MAX) NOT NULL DEFAULT '[]';
ALTER TABLE payments ALTER COLUMN slip_image_url NVARCHAR(MAX) NULL;
ALTER TABLE payments ALTER COLUMN slip_url NVARCHAR(MAX) NULL;
IF OBJECT_ID('playlists', 'U') IS NULL
CREATE TABLE playlists (
 playlist_id BIGINT IDENTITY(1,1) PRIMARY KEY, user_id BIGINT NOT NULL,
 name NVARCHAR(120) NOT NULL, created_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_playlist_user FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
IF OBJECT_ID('playlist_items', 'U') IS NULL
CREATE TABLE playlist_items (
 playlist_id BIGINT NOT NULL, movie_id BIGINT NOT NULL,
 PRIMARY KEY(playlist_id,movie_id),
 CONSTRAINT fk_item_playlist FOREIGN KEY(playlist_id) REFERENCES playlists(playlist_id) ON DELETE CASCADE,
 CONSTRAINT fk_item_movie FOREIGN KEY(movie_id) REFERENCES movies(movie_id) ON DELETE CASCADE
);
IF OBJECT_ID('support_tickets', 'U') IS NULL
CREATE TABLE support_tickets (
 ticket_id BIGINT IDENTITY(1,1) PRIMARY KEY, user_id BIGINT NOT NULL,
 subject NVARCHAR(200) NOT NULL, category NVARCHAR(80) NOT NULL,
 priority NVARCHAR(20) NOT NULL, status NVARCHAR(20) NOT NULL DEFAULT 'open',
 message NVARCHAR(MAX) NOT NULL, created_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_support_user FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
IF OBJECT_ID('support_replies', 'U') IS NULL
CREATE TABLE support_replies (
 reply_id BIGINT IDENTITY(1,1) PRIMARY KEY, ticket_id BIGINT NOT NULL,
 user_id BIGINT NOT NULL, message NVARCHAR(MAX) NOT NULL, created_at DATETIME2 DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_reply_ticket FOREIGN KEY(ticket_id) REFERENCES support_tickets(ticket_id) ON DELETE CASCADE
);
-- Preserve the original flat watchlist data as a named playlist once.
INSERT INTO playlists(user_id,name)
SELECT DISTINCT w.user_id,'Saved movies' FROM watchlist w
WHERE NOT EXISTS(SELECT 1 FROM playlists p WHERE p.user_id=w.user_id);
INSERT INTO playlist_items(playlist_id,movie_id)
SELECT p.playlist_id,w.movie_id FROM watchlist w JOIN playlists p ON p.user_id=w.user_id AND p.name='Saved movies'
WHERE NOT EXISTS(SELECT 1 FROM playlist_items i WHERE i.playlist_id=p.playlist_id AND i.movie_id=w.movie_id);
