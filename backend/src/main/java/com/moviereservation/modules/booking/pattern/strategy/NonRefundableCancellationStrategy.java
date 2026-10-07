package com.moviereservation.modules.booking.pattern.strategy;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** Concrete Strategy: less than 4 hours before the show -> no refund. */
@Component
public class NonRefundableCancellationStrategy implements RefundPolicyStrategy {
    @Override
    public boolean supports(long hoursBeforeShow) {
        return hoursBeforeShow < 4;
    }

    @Override
    public RefundDecision calculate(BigDecimal originalAmount) {
        return new RefundDecision(
                BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP),
                originalAmount,
                0.0,
                "Cancelled < 4 hours prior to showtime (Strictly non-refundable)."
        );
    }
}
