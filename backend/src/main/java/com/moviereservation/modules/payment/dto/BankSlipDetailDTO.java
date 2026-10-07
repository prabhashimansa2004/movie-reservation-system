package com.moviereservation.modules.payment.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class BankSlipDetailDTO {
    private Long paymentId;
    private Long bookingId;
    private String customerName;
    private String customerPhone;
    private String customerEmail;
    private String movieTitle;
    private String hallName;
    private BigDecimal amount;
    private String slipUrl;
    private String transactionReference;
    private String status;
    private LocalDateTime createdAt;

    public BankSlipDetailDTO() {}

    public BankSlipDetailDTO(Long paymentId, Long bookingId, String customerName, String customerPhone, String customerEmail, String movieTitle, String hallName, BigDecimal amount, String slipUrl, String transactionReference, String status, LocalDateTime createdAt) {
        this.paymentId = paymentId;
        this.bookingId = bookingId;
        this.customerName = customerName;
        this.customerPhone = customerPhone;
        this.customerEmail = customerEmail;
        this.movieTitle = movieTitle;
        this.hallName = hallName;
        this.amount = amount;
        this.slipUrl = slipUrl;
        this.transactionReference = transactionReference;
        this.status = status;
        this.createdAt = createdAt;
    }

    public static Builder builder() {
        return new Builder();
    }

    public Long getPaymentId() { return paymentId; }
    public void setPaymentId(Long paymentId) { this.paymentId = paymentId; }

    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }

    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }

    public String getMovieTitle() { return movieTitle; }
    public void setMovieTitle(String movieTitle) { this.movieTitle = movieTitle; }

    public String getHallName() { return hallName; }
    public void setHallName(String hallName) { this.hallName = hallName; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getSlipUrl() { return slipUrl; }
    public void setSlipUrl(String slipUrl) { this.slipUrl = slipUrl; }

    public String getTransactionReference() { return transactionReference; }
    public void setTransactionReference(String transactionReference) { this.transactionReference = transactionReference; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public static class Builder {
        private Long paymentId;
        private Long bookingId;
        private String customerName;
        private String customerPhone;
        private String customerEmail;
        private String movieTitle;
        private String hallName;
        private BigDecimal amount;
        private String slipUrl;
        private String transactionReference;
        private String status;
        private LocalDateTime createdAt;

        public Builder paymentId(Long paymentId) { this.paymentId = paymentId; return this; }
        public Builder bookingId(Long bookingId) { this.bookingId = bookingId; return this; }
        public Builder customerName(String customerName) { this.customerName = customerName; return this; }
        public Builder customerPhone(String customerPhone) { this.customerPhone = customerPhone; return this; }
        public Builder customerEmail(String customerEmail) { this.customerEmail = customerEmail; return this; }
        public Builder movieTitle(String movieTitle) { this.movieTitle = movieTitle; return this; }
        public Builder hallName(String hallName) { this.hallName = hallName; return this; }
        public Builder amount(BigDecimal amount) { this.amount = amount; return this; }
        public Builder slipUrl(String slipUrl) { this.slipUrl = slipUrl; return this; }
        public Builder transactionReference(String transactionReference) { this.transactionReference = transactionReference; return this; }
        public Builder status(String status) { this.status = status; return this; }
        public Builder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }

        public BankSlipDetailDTO build() {
            return new BankSlipDetailDTO(paymentId, bookingId, customerName, customerPhone, customerEmail, movieTitle, hallName, amount, slipUrl, transactionReference, status, createdAt);
        }
    }
}
