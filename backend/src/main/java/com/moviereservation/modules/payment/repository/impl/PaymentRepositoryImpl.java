package com.moviereservation.modules.payment.repository.impl;

import com.moviereservation.modules.payment.model.Payment;
import com.moviereservation.modules.payment.model.PaymentMethod;
import com.moviereservation.modules.payment.model.PaymentStatus;
import com.moviereservation.modules.payment.repository.PaymentRepository;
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
import java.util.List;
import java.util.Optional;

@Repository
public class PaymentRepositoryImpl implements PaymentRepository {

    private static final Logger log = LoggerFactory.getLogger(PaymentRepositoryImpl.class);

    private final JdbcTemplate jdbcTemplate;

    public PaymentRepositoryImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<Payment> paymentRowMapper = (rs, rowNum) -> Payment.builder()
            .paymentId(rs.getLong("payment_id"))
            .bookingId(rs.getObject("booking_id")==null?null:rs.getLong("booking_id"))
            .streamingPurchaseId(rs.getObject("streaming_purchase_id")==null?null:rs.getLong("streaming_purchase_id"))
            .paymentMethod(PaymentMethod.valueOf("BANK_TRANSFER".equals(rs.getString("payment_method")) ? "BANK_SLIP" : rs.getString("payment_method")))
            .paymentStatus(PaymentStatus.valueOf(rs.getString("status")))
            .slipImageUrl(rs.getString("slip_image_url"))
            .amount(rs.getBigDecimal("amount"))
            .transactionReference(rs.getString("transaction_reference"))
            .verifiedBy(rs.getObject("verified_by_staff_id") != null ? rs.getLong("verified_by_staff_id") : null)
            .verifiedAt(rs.getTimestamp("verified_at") != null ? rs.getTimestamp("verified_at").toLocalDateTime() : null)
            .transactionDate(rs.getTimestamp("created_at") != null ? rs.getTimestamp("created_at").toLocalDateTime() : null)
            .build();

    @Override
    public Long createPayment(Payment payment) {
        String sql = "INSERT INTO payments (booking_id, payment_method, status, slip_image_url, amount, transaction_reference, streaming_purchase_id) " +
                     "VALUES (?, ?, ?, ?, ?, ?, ?)";
        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setObject(1, payment.getBookingId(), java.sql.Types.BIGINT);
            ps.setObject(7, payment.getStreamingPurchaseId(), java.sql.Types.BIGINT);
            ps.setString(2, payment.getPaymentMethod().name());
            ps.setString(3, payment.getPaymentStatus().name());
            ps.setString(4, payment.getSlipImageUrl());
            ps.setBigDecimal(5, payment.getAmount());
            ps.setString(6, payment.getTransactionReference());
            return ps;
        }, keyHolder);

        Number key = keyHolder.getKey();
        return key != null ? key.longValue() : null;
    }

    @Override
    public Optional<Payment> findById(Long paymentId) {
        String sql = "SELECT payment_id, booking_id, streaming_purchase_id, payment_method, status, slip_image_url, amount, transaction_reference, verified_by_staff_id, verified_at, created_at " +
                     "FROM payments WITH (UPDLOCK,ROWLOCK) WHERE payment_id = ?";
        try {
            Payment payment = jdbcTemplate.queryForObject(sql, paymentRowMapper, paymentId);
            return Optional.ofNullable(payment);
        } catch (EmptyResultDataAccessException e) {
            return Optional.empty();
        }
    }

    @Override
    public Optional<Payment> findByBookingId(Long bookingId) {
        String sql = "SELECT payment_id, booking_id, streaming_purchase_id, payment_method, status, slip_image_url, amount, transaction_reference, verified_by_staff_id, verified_at, created_at " +
                     "FROM payments WHERE booking_id = ?";
        try {
            Payment payment = jdbcTemplate.queryForObject(sql, paymentRowMapper, bookingId);
            return Optional.ofNullable(payment);
        } catch (EmptyResultDataAccessException e) {
            return Optional.empty();
        }
    }

    @Override
    public List<Payment> findPendingPayments() {
        String sql = "SELECT payment_id, booking_id, streaming_purchase_id, payment_method, status, slip_image_url, amount, transaction_reference, verified_by_staff_id, verified_at, created_at " +
                     "FROM payments WHERE status = 'PENDING' ORDER BY created_at ASC";
        return jdbcTemplate.query(sql, paymentRowMapper);
    }

    @Override
    public void updatePaymentStatus(Long paymentId, PaymentStatus status, Long verifiedBy) {
        String sql = "UPDATE payments SET status = ?, verified_by_staff_id = ?, verified_at = CURRENT_TIMESTAMP WHERE payment_id = ?";
        jdbcTemplate.update(sql, status.name(), verifiedBy, paymentId);
        log.info("Updated payment_id={} to status={} by user_id={}", paymentId, status, verifiedBy);
    }
}
