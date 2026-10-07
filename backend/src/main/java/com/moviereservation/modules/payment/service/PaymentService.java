package com.moviereservation.modules.payment.service;

import com.moviereservation.modules.payment.dto.BankDetailsResponse;
import com.moviereservation.modules.payment.dto.CheckoutPaymentRequest;
import com.moviereservation.modules.payment.dto.PaymentResponse;
import com.moviereservation.modules.payment.dto.VerifyPaymentRequest;

import java.util.List;

public interface PaymentService {
    BankDetailsResponse getBankDetails();
    PaymentResponse processCheckout(CheckoutPaymentRequest request);
    PaymentResponse verifyPayment(VerifyPaymentRequest request);
    List<PaymentResponse> getPendingPayments();
    java.util.Map<String,Object> purchaseStreaming(long userId,long movieId,CheckoutPaymentRequest request);
}
