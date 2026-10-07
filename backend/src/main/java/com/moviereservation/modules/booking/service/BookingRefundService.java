package com.moviereservation.modules.booking.service;

import com.moviereservation.modules.booking.dto.RefundResponse;

public interface BookingRefundService {
    RefundResponse cancelAndRefundBooking(Long bookingId, String reason);
}
