package com.moviereservation.modules.booking.service.impl;

import com.moviereservation.common.exception.BadRequestException;
import com.moviereservation.common.exception.ResourceNotFoundException;
import com.moviereservation.modules.booking.dto.RefundResponse;
import com.moviereservation.modules.booking.model.Booking;
import com.moviereservation.modules.booking.model.BookingStatus;
import com.moviereservation.modules.booking.pattern.strategy.RefundDecision;
import com.moviereservation.modules.booking.pattern.strategy.RefundPolicyContext;
import com.moviereservation.modules.booking.repository.BookingRepository;
import com.moviereservation.modules.booking.service.BookingRefundService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;

@Service
public class BookingRefundServiceImpl implements BookingRefundService {

    private static final Logger log = LoggerFactory.getLogger(BookingRefundServiceImpl.class);

    private final BookingRepository bookingRepository;
    private final org.springframework.jdbc.core.JdbcTemplate db;
    private final RefundPolicyContext refundPolicyContext;

    public BookingRefundServiceImpl(
            BookingRepository bookingRepository,
            org.springframework.jdbc.core.JdbcTemplate db,
            RefundPolicyContext refundPolicyContext) {
        this.db = db;
        this.bookingRepository = bookingRepository;
        this.refundPolicyContext = refundPolicyContext;
    }

    @Override
    @Transactional
    public RefundResponse cancelAndRefundBooking(Long bookingId, String reason) {
        log.info("Processing cancellation and refund for booking_id={}, reason={}", bookingId, reason);

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + bookingId));

        if (booking.getBookingStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("This booking has already been cancelled.");
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime showTime = bookingRepository.findShowStartTimeByBookingId(bookingId);

        if (showTime == null) {
            throw new BadRequestException("Unable to determine showtime for booking.");
        }

        // Calculate hours before showtime
        long hoursBeforeShow = Duration.between(now, showTime).toHours();
        log.info("Cancellation requested {} hours prior to showtime (show_time={}, now={})", hoursBeforeShow, showTime, now);

        BigDecimal originalAmount = booking.getBookingStatus() == BookingStatus.PENDING
                ? BigDecimal.ZERO
                : booking.getFinalAmount();

        // Strategy Pattern: choose the same refund rule that used to be implemented
        // as an if/else chain in this service.
        RefundDecision refundDecision = refundPolicyContext.calculate(hoursBeforeShow, originalAmount);
        BigDecimal refundAmount = refundDecision.refundAmount();
        BigDecimal cancellationFee = refundDecision.cancellationFee();
        double refundPercentage = refundDecision.refundPercentage();
        String policyApplied = refundDecision.policyApplied();

        // 1. Update booking status to CANCELLED
        bookingRepository.updateStatus(bookingId, BookingStatus.CANCELLED);

        // 2. Release reserved seats in show_seats and delete any locks
        bookingRepository.releaseSeatsByBookingId(bookingId);

        db.update("UPDATE payments SET status='REJECTED' WHERE booking_id=? AND status='PENDING'",bookingId);

        // 3. Record refund details in cancellations_refunds table
        String finalReason = (reason != null && !reason.isBlank()) ? reason : "Customer requested cancellation";
        bookingRepository.recordCancellationRefund(bookingId, originalAmount, cancellationFee, refundAmount, finalReason);

        log.info("Booking {} successfully cancelled. Refund: {}, Fee: {}", bookingId, refundAmount, cancellationFee);

        return RefundResponse.builder()
                .bookingId(bookingId)
                .originalAmount(originalAmount)
                .cancellationFee(cancellationFee)
                .refundAmount(refundAmount)
                .refundPercentage(refundPercentage)
                .refundStatus(refundAmount.compareTo(BigDecimal.ZERO) > 0 ? "PROCESSED" : "NO_REFUND")
                .policyApplied(policyApplied)
                .cancellationTime(now)
                .build();
    }
}
