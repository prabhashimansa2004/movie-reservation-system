package com.moviereservation.modules.booking.service;

import com.moviereservation.modules.booking.dto.BookingHistoryResponse;
import com.moviereservation.modules.booking.dto.ReservationRequest;
import com.moviereservation.modules.booking.dto.ReservationResponse;

import java.util.List;

public interface BookingService {

    ReservationResponse reserveSeats(ReservationRequest request);

    List<BookingHistoryResponse> getUserBookingHistory(Long userId);

    void cancelBooking(Long bookingId);
}
