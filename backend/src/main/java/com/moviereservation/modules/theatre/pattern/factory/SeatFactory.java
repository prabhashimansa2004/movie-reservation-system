package com.moviereservation.modules.theatre.pattern.factory;

import org.springframework.stereotype.Component;

/**
 * Factory Pattern: centralizes creation of REGULAR, PREMIUM and VIP seat specifications.
 */
@Component
public class SeatFactory {

    public SeatSpec createSeat(int rowIndex, int totalRows, int column) {
        String row = String.valueOf((char) ('A' + rowIndex));
        String tier = tierForRow(rowIndex, totalRows);
        return new SeatSpec(row + column, row, column, tier, priceForTier(tier));
    }

    public double priceForTier(String tier) {
        return switch (tier.toUpperCase()) {
            case "VIP" -> 2100.0;
            case "PREMIUM" -> 1350.0;
            case "REGULAR" -> 850.0;
            default -> throw new IllegalArgumentException("Unsupported seat tier: " + tier);
        };
    }

    private String tierForRow(int rowIndex, int totalRows) {
        if (rowIndex == totalRows - 1) {
            return "VIP";
        }
        if (rowIndex >= totalRows - 2) {
            return "PREMIUM";
        }
        return "REGULAR";
    }
}
