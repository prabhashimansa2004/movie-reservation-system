package com.moviereservation.modules.payment.controller;

import com.moviereservation.common.ApiResponse;
import com.moviereservation.modules.payment.dto.BankDetailsResponse;
import com.moviereservation.modules.payment.dto.CheckoutPaymentRequest;
import com.moviereservation.modules.payment.dto.PaymentResponse;
import com.moviereservation.modules.payment.dto.VerifyPaymentRequest;
import com.moviereservation.modules.payment.service.PaymentService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")

public class PaymentController {

    private static final Logger log = LoggerFactory.getLogger(PaymentController.class);

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping("/bank-details")
    public ResponseEntity<ApiResponse<BankDetailsResponse>> getBankDetails() {
        log.info("REST: GET /api/payments/bank-details");
        BankDetailsResponse response = paymentService.getBankDetails();
        return ResponseEntity.ok(ApiResponse.success("Cinema bank details retrieved", response));
    }

    @PostMapping("/checkout")
    public ResponseEntity<ApiResponse<PaymentResponse>> processCheckout(@RequestBody CheckoutPaymentRequest request) {
        log.info("REST: POST /api/payments/checkout for booking_id={}", request.getBookingId());
        // Checkout is atomic with /bookings/reserve. Prevent duplicate standalone charging.
        throw new com.moviereservation.common.exception.BadRequestException("Submit payment together with /bookings/reserve.");

    }

    @PostMapping("/streaming/{movieId}")
    public ApiResponse<java.util.Map<String,Object>> purchaseStreaming(@PathVariable long movieId,@RequestBody CheckoutPaymentRequest request){
        return ApiResponse.ok("Streaming purchase",paymentService.purchaseStreaming(com.moviereservation.common.CurrentUser.id(),movieId,request));
    }

    @PostMapping("/verify")
    public ResponseEntity<ApiResponse<PaymentResponse>> verifyPayment(@RequestBody VerifyPaymentRequest request) {
        log.info("REST: POST /api/payments/verify for payment_id={}", request.getPaymentId());
        com.moviereservation.common.CurrentUser.requireRoles("THEATRE_MANAGER","TICKET_STAFF");
        request.setStaffUserId(com.moviereservation.common.CurrentUser.id());
        PaymentResponse response = paymentService.verifyPayment(request);
        return ResponseEntity.ok(ApiResponse.success("Payment verification status updated", response));
    }

    @GetMapping("/pending")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getPendingPayments() {
        log.info("REST: GET /api/payments/pending");
        List<PaymentResponse> list = paymentService.getPendingPayments();
        return ResponseEntity.ok(ApiResponse.success("Pending slip verifications retrieved", list));
    }
}
