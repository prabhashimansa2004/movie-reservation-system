package com.moviereservation.modules.booking.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class RefundResponse {
    private Long bookingId;
    private BigDecimal originalAmount;
    private BigDecimal cancellationFee;
    private BigDecimal refundAmount;
    private double refundPercentage;
    private String refundStatus;
    private String policyApplied;
    private LocalDateTime cancellationTime;

    public RefundResponse() {}

    public RefundResponse(Long bookingId, BigDecimal originalAmount, BigDecimal cancellationFee,
                          BigDecimal refundAmount, double refundPercentage, String refundStatus,
                          String policyApplied, LocalDateTime cancellationTime) {
        this.bookingId = bookingId;
        this.originalAmount = originalAmount;
        this.cancellationFee = cancellationFee;
        this.refundAmount = refundAmount;
        this.refundPercentage = refundPercentage;
        this.refundStatus = refundStatus;
        this.policyApplied = policyApplied;
        this.cancellationTime = cancellationTime;
    }

    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }

    public BigDecimal getOriginalAmount() { return originalAmount; }
    public void setOriginalAmount(BigDecimal originalAmount) { this.originalAmount = originalAmount; }

    public BigDecimal getCancellationFee() { return cancellationFee; }
    public void setCancellationFee(BigDecimal cancellationFee) { this.cancellationFee = cancellationFee; }

    public BigDecimal getRefundAmount() { return refundAmount; }
    public void setRefundAmount(BigDecimal refundAmount) { this.refundAmount = refundAmount; }

    public double getRefundPercentage() { return refundPercentage; }
    public void setRefundPercentage(double refundPercentage) { this.refundPercentage = refundPercentage; }

    public String getRefundStatus() { return refundStatus; }
    public void setRefundStatus(String refundStatus) { this.refundStatus = refundStatus; }

    public String getPolicyApplied() { return policyApplied; }
    public void setPolicyApplied(String policyApplied) { this.policyApplied = policyApplied; }

    public LocalDateTime getCancellationTime() { return cancellationTime; }
    public void setCancellationTime(LocalDateTime cancellationTime) { this.cancellationTime = cancellationTime; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Long bookingId;
        private BigDecimal originalAmount;
        private BigDecimal cancellationFee;
        private BigDecimal refundAmount;
        private double refundPercentage;
        private String refundStatus;
        private String policyApplied;
        private LocalDateTime cancellationTime;

        public Builder bookingId(Long bookingId) { this.bookingId = bookingId; return this; }
        public Builder originalAmount(BigDecimal originalAmount) { this.originalAmount = originalAmount; return this; }
        public Builder cancellationFee(BigDecimal cancellationFee) { this.cancellationFee = cancellationFee; return this; }
        public Builder refundAmount(BigDecimal refundAmount) { this.refundAmount = refundAmount; return this; }
        public Builder refundPercentage(double refundPercentage) { this.refundPercentage = refundPercentage; return this; }
        public Builder refundStatus(String refundStatus) { this.refundStatus = refundStatus; return this; }
        public Builder policyApplied(String policyApplied) { this.policyApplied = policyApplied; return this; }
        public Builder cancellationTime(LocalDateTime cancellationTime) { this.cancellationTime = cancellationTime; return this; }

        public RefundResponse build() {
            return new RefundResponse(bookingId, originalAmount, cancellationFee, refundAmount,
                    refundPercentage, refundStatus, policyApplied, cancellationTime);
        }
    }
}
