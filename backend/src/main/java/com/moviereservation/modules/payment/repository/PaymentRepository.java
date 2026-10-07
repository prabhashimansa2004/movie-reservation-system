package com.moviereservation.modules.payment.repository;

import com.moviereservation.modules.payment.model.Payment;
import com.moviereservation.modules.payment.model.PaymentStatus;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository {
    Long createPayment(Payment payment);
    Optional<Payment> findById(Long paymentId);
    Optional<Payment> findByBookingId(Long bookingId);
    List<Payment> findPendingPayments();
    void updatePaymentStatus(Long paymentId, PaymentStatus status, Long verifiedBy);
}
