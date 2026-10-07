package com.moviereservation.modules.payment.dto;

import com.moviereservation.modules.payment.model.PaymentStatus;

public class VerifyPaymentRequest {
    private Long paymentId;
    private PaymentStatus status;
    private Long staffUserId;
    private String notes;

    public VerifyPaymentRequest() {}

    public Long getPaymentId() { return paymentId; }
    public void setPaymentId(Long paymentId) { this.paymentId = paymentId; }

    public PaymentStatus getStatus() { return status; }
    public void setStatus(PaymentStatus status) { this.status = status; }

    public void setStatus(String statusStr) {
        if (statusStr != null) {
            try {
                this.status = PaymentStatus.valueOf(statusStr.trim().toUpperCase());
            } catch (IllegalArgumentException e) {
                this.status = null;
            }
        }
    }

    public Long getStaffUserId() { return staffUserId; }
    public void setStaffUserId(Long staffUserId) { this.staffUserId = staffUserId; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
