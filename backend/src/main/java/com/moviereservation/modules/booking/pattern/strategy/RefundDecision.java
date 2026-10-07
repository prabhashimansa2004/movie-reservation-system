package com.moviereservation.modules.booking.pattern.strategy;

import java.math.BigDecimal;

/** Result returned by a refund policy strategy. */
public record RefundDecision(
        BigDecimal refundAmount,
        BigDecimal cancellationFee,
        double refundPercentage,
        String policyApplied) {
}
