package com.moviereservation.modules.auth.repository.impl;

import com.moviereservation.modules.auth.model.CustomerProfile;
import com.moviereservation.modules.auth.model.User;
import com.moviereservation.modules.auth.model.UserRole;
import com.moviereservation.modules.auth.repository.AuthRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

@Repository
public class AuthRepositoryImpl implements AuthRepository {

    private static final Logger log = LoggerFactory.getLogger(AuthRepositoryImpl.class);

    private final JdbcTemplate jdbcTemplate;

    public AuthRepositoryImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<User> userRowMapper = (rs, rowNum) -> User.builder()
            .userId(rs.getLong("user_id"))
            .name(rs.getString("name"))
            .email(rs.getString("email"))
            .passwordHash(rs.getString("password_hash"))
            .role(UserRole.valueOf(rs.getString("role")))
            .isActive(rs.getBoolean("is_active"))
            .createdAt(rs.getTimestamp("created_at") != null ? rs.getTimestamp("created_at").toLocalDateTime() : null)
            .build();

    private final RowMapper<CustomerProfile> profileRowMapper = (rs, rowNum) -> CustomerProfile.builder()
            .profileId(rs.getLong("profile_id"))
            .userId(rs.getLong("user_id"))
            .phoneNumber(rs.getString("phone_number"))
            .preferredGenres(rs.getString("preferred_genres"))
            .createdAt(rs.getTimestamp("created_at") != null ? rs.getTimestamp("created_at").toLocalDateTime() : null)
            .build();

    @Override
    public Optional<User> findByEmail(String email) {
        String sql = "SELECT user_id, name, email, password_hash, role, is_active, created_at FROM users WHERE LOWER(email) = LOWER(?)";
        try {
            User user = jdbcTemplate.queryForObject(sql, userRowMapper, email);
            return Optional.ofNullable(user);
        } catch (EmptyResultDataAccessException e) {
            return Optional.empty();
        }
    }

    @Override
    public Optional<User> findByEmailAndRole(String email, UserRole role) {
        String sql = "SELECT user_id, name, email, password_hash, role, is_active, created_at FROM users WHERE LOWER(email) = LOWER(?) AND role = ?";
        try {
            User user = jdbcTemplate.queryForObject(sql, userRowMapper, email, role.name());
            return Optional.ofNullable(user);
        } catch (EmptyResultDataAccessException e) {
            return Optional.empty();
        }
    }

    @Override
    public Optional<User> findById(Long userId) {
        String sql = "SELECT user_id, name, email, password_hash, role, is_active, created_at FROM users WHERE user_id = ?";
        try {
            User user = jdbcTemplate.queryForObject(sql, userRowMapper, userId);
            return Optional.ofNullable(user);
        } catch (EmptyResultDataAccessException e) {
            return Optional.empty();
        }
    }

    @Override
    public Long createUser(User user) {
        String sql = "INSERT INTO users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, ?)";
        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, user.getName());
            ps.setString(2, user.getEmail());
            ps.setString(3, user.getPasswordHash());
            ps.setString(4, user.getRole().name());
            ps.setInt(5, (user.getIsActive() != null && user.getIsActive()) ? 1 : 0);
            return ps;
        }, keyHolder);

        Number key = keyHolder.getKey();
        return key != null ? key.longValue() : null;
    }

    @Override
    public void createCustomerProfile(CustomerProfile profile) {
        String sql = "INSERT INTO customer_profiles (user_id, phone_number, preferred_genres) VALUES (?, ?, ?)";
        jdbcTemplate.update(sql, profile.getUserId(), profile.getPhoneNumber(), profile.getPreferredGenres());
        if(profile.getPreferredGenres()!=null)for(String genre:java.util.Arrays.stream(profile.getPreferredGenres().split(",")).map(String::trim).filter(g->!g.isBlank()).distinct().toList())
            jdbcTemplate.update("INSERT INTO customer_preferences(user_id,genre_name) VALUES(?,?)",profile.getUserId(),genre);
    }

    @Override
    public Optional<CustomerProfile> findProfileByUserId(Long userId) {
        String sql = "SELECT profile_id, user_id, phone_number, preferred_genres, created_at FROM customer_profiles WHERE user_id = ?";
        try {
            CustomerProfile profile = jdbcTemplate.queryForObject(sql, profileRowMapper, userId);
            return Optional.ofNullable(profile);
        } catch (EmptyResultDataAccessException e) {
            return Optional.empty();
        }
    }

    @Override
    public void createPasswordResetOtp(Long userId, String otpCode, int expirationMinutes) {


        // Invalidate previous OTPs for this user
        String invalidateSql = "UPDATE password_resets SET is_used = 1 WHERE user_id = ?";
        jdbcTemplate.update(invalidateSql, userId);

        Timestamp expiresAt = Timestamp.from(Instant.now().plus(expirationMinutes, ChronoUnit.MINUTES));
        String sql = "INSERT INTO password_resets (user_id, otp_code, expiration_time, is_used) VALUES (?, ?, ?, 0)";
        jdbcTemplate.update(sql, userId, otpCode, expiresAt);
        log.info("Created password reset OTP for user_id={}, expires_at={}", userId, expiresAt);
    }

    @Override
    public boolean verifyOtp(String email, String otpCode) {
        String sql = "SELECT COUNT(*) FROM password_resets pr " +
                     "JOIN users u ON pr.user_id = u.user_id " +
                     "WHERE LOWER(u.email) = LOWER(?) AND pr.otp_code = ? AND pr.is_used = 0 AND pr.expiration_time > CURRENT_TIMESTAMP";
        Integer count = jdbcTemplate.queryForObject(sql, Integer.class, email, otpCode);
        return count != null && count > 0;
    }

    @Override
    public void updatePassword(String email, String encodedPassword) {
        String sql = "UPDATE users SET password_hash = ? WHERE LOWER(email) = LOWER(?)";
        jdbcTemplate.update(sql, encodedPassword, email);
        log.info("Updated password for user email={}", email);
    }

    @Override
    public void markOtpAsUsed(String email, String otpCode) {
        String sql = "UPDATE password_resets SET is_used = 1 WHERE user_id IN (SELECT user_id FROM users WHERE LOWER(email) = LOWER(?)) AND otp_code = ?";
        jdbcTemplate.update(sql, email, otpCode);
    }
}
