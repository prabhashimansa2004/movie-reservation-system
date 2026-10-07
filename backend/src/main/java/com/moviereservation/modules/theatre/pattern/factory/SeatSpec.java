package com.moviereservation.modules.theatre.pattern.factory;

/**
 * Value created by SeatFactory. Keeping the creation rules in one place prevents
 * controllers from duplicating tier and price calculations.
 */
public record SeatSpec(String seatNumber, String row, int column, String tier, double basePrice) {
}
