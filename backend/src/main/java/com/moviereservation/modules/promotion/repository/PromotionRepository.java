package com.moviereservation.modules.promotion.repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface PromotionRepository {

    /**
     * UC-06: Evaluates coupon codes. If multiple codes are supplied and any is non-stackable,
     * it blocks stacking.
     */
    Optional<BigDecimal> applyCoupon(String promoCode, BigDecimal totalAmount, List<String> alreadyAppliedCodes);

    boolean isStackable(String promoCode);
}
