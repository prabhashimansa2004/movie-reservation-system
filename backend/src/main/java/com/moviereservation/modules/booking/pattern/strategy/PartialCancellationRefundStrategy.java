package com.moviereservation.modules.booking.pattern.strategy;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** Concrete Strategy: 4-24 hours before the show -> 50% refund. */
@Component
public class PartialCancellationRefundStrategy implements RefundPolicyStrategy {
    @Override
    public boolean supports(long hoursBeforeShow) {
        return hoursBeforeShow >= 4 && hoursBeforeShow <= 24;
    }

    @Override
    public RefundDecision calculate(BigDecimal originalAmount) {
        BigDecimal refund = originalAmount.multiply(BigDecimal.valueOf(0.50)).setScale(2, RoundingMode.HALF_UP);
        return new RefundDecision(
                refund,
                originalAmount.subtract(refund),
                50.0,
                "Cancelled between 4 to 24 hours prior to showtime (50% refund)."
        );
    }
}
