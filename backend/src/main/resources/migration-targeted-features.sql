-- Repeatable upgrade for streaming purchases. No existing rows are deleted.
-- Decimal precision preserves requested ticket prices across refreshes and seat edits.
ALTER TABLE shows ALTER COLUMN price_multiplier DECIMAL(12,6) NULL;
IF COL_LENGTH('movies','streaming_price') IS NULL
 ALTER TABLE movies ADD streaming_price DECIMAL(10,2) NULL;
-- NULL means staff have not set a streaming price; purchasing is disabled until configured.
IF OBJECT_ID('streaming_purchases','U') IS NULL
 CREATE TABLE streaming_purchases (
  purchase_id BIGINT IDENTITY(1,1) PRIMARY KEY,
  user_id BIGINT NOT NULL, movie_id BIGINT NOT NULL,
  created_at DATETIME2 NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uk_stream_purchase UNIQUE(user_id,movie_id),
  CONSTRAINT fk_stream_purchase_user FOREIGN KEY(user_id) REFERENCES users(user_id),
  CONSTRAINT fk_stream_purchase_movie FOREIGN KEY(movie_id) REFERENCES movies(movie_id)
 );
ALTER TABLE payments ALTER COLUMN booking_id BIGINT NULL;
IF COL_LENGTH('payments','streaming_purchase_id') IS NULL
 ALTER TABLE payments ADD streaming_purchase_id BIGINT NULL
 CONSTRAINT fk_payment_stream_purchase FOREIGN KEY REFERENCES streaming_purchases(purchase_id);
IF NOT EXISTS(SELECT 1 FROM sys.check_constraints WHERE name='ck_payment_target')
 ALTER TABLE payments ADD CONSTRAINT ck_payment_target CHECK (
  (booking_id IS NOT NULL AND streaming_purchase_id IS NULL) OR
  (booking_id IS NULL AND streaming_purchase_id IS NOT NULL)
 );
