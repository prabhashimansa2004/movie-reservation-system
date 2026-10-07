package com.moviereservation.modules.booking.pattern.strategy;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

/**
 * Strategy Context: selects the matching refund policy and delegates the calculation.
 */
@Component
public class RefundPolicyContext {

    private final List<RefundPolicyStrategy> strategies;

    public RefundPolicyContext(List<RefundPolicyStrategy> strategies) {
        this.strategies = strategies;
    }

    public RefundDecision calculate(long hoursBeforeShow, BigDecimal originalAmount) {
        return strategies.stream()
                .filter(strategy -> strategy.supports(hoursBeforeShow))
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("No refund policy available for the cancellation window."))
                .calculate(originalAmount);
    }
}
