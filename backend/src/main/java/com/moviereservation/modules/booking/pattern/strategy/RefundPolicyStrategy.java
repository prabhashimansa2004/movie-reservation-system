package com.moviereservation.modules.booking.pattern.strategy;

import java.math.BigDecimal;

/** Strategy contract for booking cancellation/refund policies. */
public interface RefundPolicyStrategy {
    boolean supports(long hoursBeforeShow);
    RefundDecision calculate(BigDecimal originalAmount);
}
