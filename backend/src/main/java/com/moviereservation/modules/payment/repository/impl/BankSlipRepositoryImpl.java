package com.moviereservation.modules.payment.repository.impl;

import com.moviereservation.modules.payment.dto.BankSlipDetailDTO;
import com.moviereservation.modules.payment.repository.BankSlipRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Repository
public class BankSlipRepositoryImpl implements BankSlipRepository {

    private static final Logger log = LoggerFactory.getLogger(BankSlipRepositoryImpl.class);
    private final JdbcTemplate jdbcTemplate;

    public BankSlipRepositoryImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<BankSlipDetailDTO> slipDetailRowMapper = (rs, rowNum) -> BankSlipDetailDTO.builder()
            .paymentId(rs.getLong("payment_id"))
            .bookingId(rs.getObject("booking_id")==null?null:rs.getLong("booking_id"))
            .customerName(rs.getString("customer_name"))
            .customerPhone(rs.getString("phone_number"))
            .customerEmail(rs.getString("email"))
            .movieTitle(rs.getString("movie_title"))
            .hallName(rs.getString("hall_name"))
            .amount(rs.getBigDecimal("amount"))
            .slipUrl(rs.getString("slip_url") != null ? rs.getString("slip_url") : rs.getString("slip_image_url"))
            .transactionReference(rs.getString("transaction_reference"))
            .status(rs.getString("status"))
            .createdAt(rs.getTimestamp("created_at") != null ? rs.getTimestamp("created_at").toLocalDateTime() : LocalDateTime.now())
            .build();

    @Override
    public Long uploadSlip(Long bookingId, String slipUrl, BigDecimal amount, String transactionReference) {
        return com.moviereservation.common.JdbcWrites.insert(jdbcTemplate,
            "INSERT INTO payments(booking_id,payment_method,status,slip_url,slip_image_url,amount,transaction_reference) VALUES(?,'BANK_SLIP','PENDING',?,?,?,?)",bookingId,slipUrl,slipUrl,amount,transactionReference);
    }

    @Override
    public List<BankSlipDetailDTO> findPendingSlips() {
            String sql = "SELECT p.payment_id, p.booking_id, u.name AS customer_name, cp.phone_number, u.email, " +
                         "m.title AS movie_title, sh.hall_name, p.amount, p.slip_url, p.slip_image_url, " +
                         "p.transaction_reference, p.status, p.created_at " +
                         "FROM payments p " +
                         "JOIN bookings b ON p.booking_id = b.booking_id " +
                         "JOIN users u ON b.user_id = u.user_id " +
                         "LEFT JOIN customer_profiles cp ON u.user_id = cp.user_id " +
                         "JOIN shows s ON b.show_id = s.show_id " +
                         "JOIN movies m ON s.movie_id = m.movie_id " +
                         "JOIN screen_halls sh ON s.hall_id = sh.hall_id " +
                         "WHERE p.status = 'PENDING' " +
                         "UNION ALL SELECT p.payment_id,p.booking_id,u.name,cp.phone_number,u.email,m.title,'Online streaming',p.amount,p.slip_url,p.slip_image_url,p.transaction_reference,p.status,p.created_at FROM payments p JOIN streaming_purchases sp ON sp.purchase_id=p.streaming_purchase_id JOIN users u ON u.user_id=sp.user_id LEFT JOIN customer_profiles cp ON cp.user_id=u.user_id JOIN movies m ON m.movie_id=sp.movie_id WHERE p.status='PENDING' ORDER BY created_at ASC";

            return jdbcTemplate.query(sql, slipDetailRowMapper);
    }

    @Override
    @Transactional
    public boolean verifySlip(Long paymentId, String status, Long staffUserId, String notes) {
        log.info("Verifying payment slip id={}, status={}, staffId={}", paymentId, status, staffUserId);

        int n=jdbcTemplate.update("UPDATE payments SET verification_notes=? WHERE payment_id=?",notes,paymentId);
        return n>0;
    }
}
