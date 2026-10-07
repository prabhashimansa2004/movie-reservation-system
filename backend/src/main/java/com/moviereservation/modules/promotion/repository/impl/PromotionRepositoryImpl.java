package com.moviereservation.modules.promotion.repository.impl;

import com.moviereservation.common.exception.BadRequestException;
import com.moviereservation.modules.promotion.repository.PromotionRepository;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.ResultSet;
import java.util.List;
import java.util.Optional;

@Repository
public class PromotionRepositoryImpl implements PromotionRepository {

    private final JdbcTemplate jdbcTemplate;

    public PromotionRepositoryImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public boolean isStackable(String promoCode) {
        String sql = "SELECT is_stackable FROM promotions WHERE promo_code = ?";
        try {
            Boolean stackable = jdbcTemplate.queryForObject(sql, Boolean.class, promoCode);
            return Boolean.TRUE.equals(stackable);
        } catch (EmptyResultDataAccessException e) {
            return false;
        }
    }

    /**
     * UC-06: Evaluates coupon discount and enforces is_stackable = FALSE constraint.
     */
    @Override
    public Optional<BigDecimal> applyCoupon(String promoCode, BigDecimal totalAmount, List<String> alreadyAppliedCodes) {
        if (promoCode == null || promoCode.trim().isEmpty()) {
            return Optional.empty();
        }

        // UC-06 Stacking check: If there are already coupons applied, verify stacking eligibility
        if (alreadyAppliedCodes != null && !alreadyAppliedCodes.isEmpty()) {
            if (!isStackable(promoCode)) {
                throw new BadRequestException("Coupon stacking error: Promo code '" + promoCode + "' cannot be combined with other discount codes.");
            }
            for (String existingCode : alreadyAppliedCodes) {
                if (!isStackable(existingCode)) {
                    throw new BadRequestException("Coupon stacking error: Promo code '" + existingCode + "' does not allow stacking with additional codes.");
                }
            }
        }

        String sql = "SELECT discount_type, discount_value, min_booking_amount, max_discount_amount " +
                "FROM promotions " +
                "WHERE promo_code = ? AND is_active = 1 " +
                "AND CURRENT_TIMESTAMP BETWEEN valid_from AND valid_until " +
                "AND usage_count < usage_limit";

        try {
            return jdbcTemplate.query(sql, (ResultSet rs) -> {
                if (rs.next()) {
                    BigDecimal minAmount = rs.getBigDecimal("min_booking_amount");
                    if (totalAmount.compareTo(minAmount) < 0) {
                        throw new BadRequestException("Minimum booking amount of $" + minAmount + " required to use promo code '" + promoCode + "'.");
                    }

                    String type = rs.getString("discount_type");
                    BigDecimal val = rs.getBigDecimal("discount_value");
                    BigDecimal maxDiscount = rs.getBigDecimal("max_discount_amount");

                    BigDecimal calculatedDiscount = "PERCENTAGE".equalsIgnoreCase(type)
                            ? totalAmount.multiply(val).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP)
                            : val;

                    if (maxDiscount != null && calculatedDiscount.compareTo(maxDiscount) > 0) {
                        calculatedDiscount = maxDiscount;
                    }

                    return Optional.of(calculatedDiscount);
                }
                return Optional.empty();
            }, promoCode);
        } catch (EmptyResultDataAccessException e) {
            return Optional.empty();
        }
    }
}
