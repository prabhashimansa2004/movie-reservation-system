package com.moviereservation.modules.booking.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class Ticket {
    private Long ticketId;
    private Long bookingId;
    private Long showSeatId;
    private String qrCodeToken;
    private BigDecimal ticketPrice;
    private String status; // VALID, CHECKED_IN, CANCELLED
    private LocalDateTime issuedAt;

    public Ticket() {
    }

    public Ticket(Long ticketId, Long bookingId, Long showSeatId, String qrCodeToken,
                  BigDecimal ticketPrice, String status, LocalDateTime issuedAt) {
        this.ticketId = ticketId;
        this.bookingId = bookingId;
        this.showSeatId = showSeatId;
        this.qrCodeToken = qrCodeToken;
        this.ticketPrice = ticketPrice;
        this.status = status;
        this.issuedAt = issuedAt;
    }

    public Long getTicketId() {
        return ticketId;
    }

    public void setTicketId(Long ticketId) {
        this.ticketId = ticketId;
    }

    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }

    public Long getShowSeatId() {
        return showSeatId;
    }

    public void setShowSeatId(Long showSeatId) {
        this.showSeatId = showSeatId;
    }

    public String getQrCodeToken() {
        return qrCodeToken;
    }

    public void setQrCodeToken(String qrCodeToken) {
        this.qrCodeToken = qrCodeToken;
    }

    public BigDecimal getTicketPrice() {
        return ticketPrice;
    }

    public void setTicketPrice(BigDecimal ticketPrice) {
        this.ticketPrice = ticketPrice;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getIssuedAt() {
        return issuedAt;
    }

    public void setIssuedAt(LocalDateTime issuedAt) {
        this.issuedAt = issuedAt;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long ticketId;
        private Long bookingId;
        private Long showSeatId;
        private String qrCodeToken;
        private BigDecimal ticketPrice;
        private String status;
        private LocalDateTime issuedAt;

        public Builder ticketId(Long ticketId) {
            this.ticketId = ticketId;
            return this;
        }

        public Builder bookingId(Long bookingId) {
            this.bookingId = bookingId;
            return this;
        }

        public Builder showSeatId(Long showSeatId) {
            this.showSeatId = showSeatId;
            return this;
        }

        public Builder qrCodeToken(String qrCodeToken) {
            this.qrCodeToken = qrCodeToken;
            return this;
        }

        public Builder ticketPrice(BigDecimal ticketPrice) {
            this.ticketPrice = ticketPrice;
            return this;
        }

        public Builder status(String status) {
            this.status = status;
            return this;
        }

        public Builder issuedAt(LocalDateTime issuedAt) {
            this.issuedAt = issuedAt;
            return this;
        }

        public Ticket build() {
            return new Ticket(ticketId, bookingId, showSeatId, qrCodeToken, ticketPrice, status, issuedAt);
        }
    }
}
