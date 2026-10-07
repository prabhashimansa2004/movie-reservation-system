package com.moviereservation.modules.payment.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class Payment {
    private Long paymentId;
    private Long bookingId;
    private Long streamingPurchaseId;
    private PaymentMethod paymentMethod;
    private PaymentStatus paymentStatus;
    private String slipImageUrl;
    private BigDecimal amount;
    private String transactionReference;
    private Long verifiedBy;
    private LocalDateTime verifiedAt;
    private LocalDateTime transactionDate;

    public Payment() {}

    public Long getPaymentId() { return paymentId; }
    public void setPaymentId(Long paymentId) { this.paymentId = paymentId; }

    public Long getStreamingPurchaseId(){return streamingPurchaseId;}
    public void setStreamingPurchaseId(Long id){this.streamingPurchaseId=id;}

    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }

    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }

    public PaymentStatus getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(PaymentStatus paymentStatus) { this.paymentStatus = paymentStatus; }

    public String getSlipImageUrl() { return slipImageUrl; }
    public void setSlipImageUrl(String slipImageUrl) { this.slipImageUrl = slipImageUrl; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getTransactionReference() { return transactionReference; }
    public void setTransactionReference(String transactionReference) { this.transactionReference = transactionReference; }

    public Long getVerifiedBy() { return verifiedBy; }
    public void setVerifiedBy(Long verifiedBy) { this.verifiedBy = verifiedBy; }

    public LocalDateTime getVerifiedAt() { return verifiedAt; }
    public void setVerifiedAt(LocalDateTime verifiedAt) { this.verifiedAt = verifiedAt; }

    public LocalDateTime getTransactionDate() { return transactionDate; }
    public void setTransactionDate(LocalDateTime transactionDate) { this.transactionDate = transactionDate; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Long paymentId;
        private Long bookingId;
    private Long streamingPurchaseId;
        private PaymentMethod paymentMethod;
        private PaymentStatus paymentStatus;
        private String slipImageUrl;
        private BigDecimal amount;
        private String transactionReference;
        private Long verifiedBy;
        private LocalDateTime verifiedAt;
        private LocalDateTime transactionDate;

        public Builder paymentId(Long paymentId) { this.paymentId = paymentId; return this; }
        public Builder streamingPurchaseId(Long id){this.streamingPurchaseId=id;return this;}
        public Builder bookingId(Long bookingId) { this.bookingId = bookingId; return this; }
        public Builder paymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; return this; }
        public Builder paymentStatus(PaymentStatus paymentStatus) { this.paymentStatus = paymentStatus; return this; }
        public Builder slipImageUrl(String slipImageUrl) { this.slipImageUrl = slipImageUrl; return this; }
        public Builder amount(BigDecimal amount) { this.amount = amount; return this; }
        public Builder transactionReference(String transactionReference) { this.transactionReference = transactionReference; return this; }
        public Builder verifiedBy(Long verifiedBy) { this.verifiedBy = verifiedBy; return this; }
        public Builder verifiedAt(LocalDateTime verifiedAt) { this.verifiedAt = verifiedAt; return this; }
        public Builder transactionDate(LocalDateTime transactionDate) { this.transactionDate = transactionDate; return this; }

        public Payment build() {
            Payment p = new Payment();
            p.paymentId = this.paymentId;
            p.bookingId = this.bookingId;
            p.streamingPurchaseId=this.streamingPurchaseId;
            p.paymentMethod = this.paymentMethod;
            p.paymentStatus = this.paymentStatus;
            p.slipImageUrl = this.slipImageUrl;
            p.amount = this.amount;
            p.transactionReference = this.transactionReference;
            p.verifiedBy = this.verifiedBy;
            p.verifiedAt = this.verifiedAt;
            p.transactionDate = this.transactionDate;
            return p;
        }
    }
}
