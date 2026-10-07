package com.moviereservation.modules.theatre.repository;

public interface SeatRepository {

    /**
     * UC-01: Verifies whether an active confirmed reservation exists for a seat.
     * Prevents modifying or deleting seats with active bookings.
     */
    boolean hasActiveConfirmedBooking(Long seatId);

    boolean updateSeatStatus(Long seatId, String status);

    boolean deleteSeat(Long seatId);
}
