package com.moviereservation.modules.payment.controller;

import com.moviereservation.common.ApiResponse;
import com.moviereservation.modules.payment.dto.BankSlipDetailDTO;
import com.moviereservation.modules.payment.dto.VerifyPaymentRequest;
import com.moviereservation.modules.payment.repository.BankSlipRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController

public class BankSlipController {

    private static final Logger log = LoggerFactory.getLogger(BankSlipController.class);
    private final BankSlipRepository bankSlipRepository;

    private final com.moviereservation.modules.payment.service.PaymentService payments;
    private final org.springframework.jdbc.core.JdbcTemplate db;
    public BankSlipController(BankSlipRepository bankSlipRepository,com.moviereservation.modules.payment.service.PaymentService payments,org.springframework.jdbc.core.JdbcTemplate db) {
        this.payments=payments;this.db=db;
        this.bankSlipRepository = bankSlipRepository;
    }

    /**
     * Customer uploads bank deposit receipt slip.
     * POST /api/payments/upload-slip
     * Accessible by: CUSTOMER
     */
    @PostMapping("/api/payments/upload-slip")
    public ResponseEntity<ApiResponse<Map<String, Object>>> uploadSlip(@RequestBody Map<String, Object> payload) {
        Long bookingId = Long.valueOf(payload.get("bookingId").toString());
        String slipUrl = payload.containsKey("slipUrl") ? payload.get("slipUrl").toString()
                : payload.get("slipImageUrl").toString();
        BigDecimal amount = new BigDecimal(payload.get("amount").toString());
        String txnRef = payload.containsKey("transactionReference") ? payload.get("transactionReference").toString() : null;

        log.info("REST: POST /api/payments/upload-slip for bookingId={}, amount={}", bookingId, amount);
        com.moviereservation.common.CurrentUser.owner(db.queryForObject("SELECT user_id FROM bookings WHERE booking_id=?",Long.class,bookingId));
        var req=new com.moviereservation.modules.payment.dto.CheckoutPaymentRequest();req.setBookingId(bookingId);req.setPaymentMethod(com.moviereservation.modules.payment.model.PaymentMethod.BANK_SLIP);req.setSlipImageUrl(slipUrl);req.setTransactionReference(txnRef);
        Long paymentId=payments.processCheckout(req).getPaymentId();

        return ResponseEntity.ok(ApiResponse.ok("Bank slip uploaded successfully. Pending verification queue.", Map.of(
                "paymentId", paymentId,
                "bookingId", bookingId,
                "status", "PENDING"
        )));
    }

    /**
     * Counter staff & Theatre Manager fetch all PENDING bank deposit slips.
     * GET /api/counter/slips/pending
     * Accessible by: TICKET_STAFF, THEATRE_MANAGER
     */
    @GetMapping("/api/counter/slips/pending")
    public ResponseEntity<ApiResponse<List<BankSlipDetailDTO>>> getPendingSlips() {
        log.info("REST: GET /api/counter/slips/pending");
        List<BankSlipDetailDTO> pendingSlips = bankSlipRepository.findPendingSlips();
        return ResponseEntity.ok(ApiResponse.ok("Pending bank slips retrieved", pendingSlips));
    }

    /**
     * Counter staff & Theatre Manager approve or reject a bank slip.
     * PUT /api/counter/slips/{paymentId}/verify
     * Accessible by: TICKET_STAFF, THEATRE_MANAGER
     * Body: { "status": "APPROVED" | "REJECTED", "staffUserId": 3, "notes": "..." }
     */
    @PutMapping("/api/counter/slips/{paymentId}/verify")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifySlip(
            @PathVariable Long paymentId,
            @RequestBody VerifyPaymentRequest request) {

        String statusStr = request.getStatus() != null ? request.getStatus().name() : "APPROVED";
        Long staffId = com.moviereservation.common.CurrentUser.id();
        com.moviereservation.common.CurrentUser.requireRoles("THEATRE_MANAGER","TICKET_STAFF");
        request.setPaymentId(paymentId);request.setStaffUserId(staffId);
        payments.verifyPayment(request);

        log.info("REST: PUT /api/counter/slips/{}/verify with status={}, staffId={}", paymentId, statusStr, staffId);

        boolean success = bankSlipRepository.verifySlip(paymentId, statusStr, staffId, request.getNotes());

        if (success) {
            String msg = "APPROVED".equals(statusStr)
                    ? "Payment approved. Booking or streaming access is now confirmed."
                    : "Payment rejected. Check the booking or streaming purchase status.";
            return ResponseEntity.ok(ApiResponse.ok(msg, Map.of(
                    "paymentId", paymentId,
                    "status", statusStr,
                    "processedBy", staffId
            )));
        } else {
            return ResponseEntity.badRequest().body(ApiResponse.error("Payment slip not found or could not be processed."));
        }
    }
}
