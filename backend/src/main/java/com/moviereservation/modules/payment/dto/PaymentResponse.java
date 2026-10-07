package com.moviereservation.modules.payment.dto;

import com.moviereservation.modules.payment.model.PaymentMethod;
import com.moviereservation.modules.payment.model.PaymentStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class PaymentResponse {
    private Long paymentId;
    private Long bookingId;
    private PaymentMethod paymentMethod;
    private PaymentStatus paymentStatus;
    private String slipImageUrl;
    private BigDecimal amount;
    private String transactionReference;
    private LocalDateTime transactionDate;
    private String message;

    public PaymentResponse() {}

    public Long getPaymentId() { return paymentId; }
    public void setPaymentId(Long paymentId) { this.paymentId = paymentId; }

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

    public LocalDateTime getTransactionDate() { return transactionDate; }
    public void setTransactionDate(LocalDateTime transactionDate) { this.transactionDate = transactionDate; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Long paymentId;
        private Long bookingId;
        private PaymentMethod paymentMethod;
        private PaymentStatus paymentStatus;
        private String slipImageUrl;
        private BigDecimal amount;
        private String transactionReference;
        private LocalDateTime transactionDate;
        private String message;

        public Builder paymentId(Long paymentId) { this.paymentId = paymentId; return this; }
        public Builder bookingId(Long bookingId) { this.bookingId = bookingId; return this; }
        public Builder paymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; return this; }
        public Builder paymentStatus(PaymentStatus paymentStatus) { this.paymentStatus = paymentStatus; return this; }
        public Builder slipImageUrl(String slipImageUrl) { this.slipImageUrl = slipImageUrl; return this; }
        public Builder amount(BigDecimal amount) { this.amount = amount; return this; }
        public Builder transactionReference(String transactionReference) { this.transactionReference = transactionReference; return this; }
        public Builder transactionDate(LocalDateTime transactionDate) { this.transactionDate = transactionDate; return this; }
        public Builder message(String message) { this.message = message; return this; }

        public PaymentResponse build() {
            PaymentResponse r = new PaymentResponse();
            r.paymentId = this.paymentId;
            r.bookingId = this.bookingId;
            r.paymentMethod = this.paymentMethod;
            r.paymentStatus = this.paymentStatus;
            r.slipImageUrl = this.slipImageUrl;
            r.amount = this.amount;
            r.transactionReference = this.transactionReference;
            r.transactionDate = this.transactionDate;
            r.message = this.message;
            return r;
        }
    }
}
