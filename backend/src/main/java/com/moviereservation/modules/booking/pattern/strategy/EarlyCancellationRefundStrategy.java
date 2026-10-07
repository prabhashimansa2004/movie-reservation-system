package com.moviereservation.modules.booking.pattern.strategy;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** Concrete Strategy: more than 24 hours before the show -> 90% refund. */
@Component
public class EarlyCancellationRefundStrategy implements RefundPolicyStrategy {
    @Override
    public boolean supports(long hoursBeforeShow) {
        return hoursBeforeShow > 24;
    }

    @Override
    public RefundDecision calculate(BigDecimal originalAmount) {
        BigDecimal refund = originalAmount.multiply(BigDecimal.valueOf(0.90)).setScale(2, RoundingMode.HALF_UP);
        return new RefundDecision(
                refund,
                originalAmount.subtract(refund),
                90.0,
                "Cancelled > 24 hours prior to showtime (90% refund, 10% processing fee retained)."
        );
    }
}
