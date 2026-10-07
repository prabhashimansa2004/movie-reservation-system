package com.moviereservation.modules.booking.dto;

import java.math.BigDecimal;

public class TicketDTO {
    private Long ticketId;
    private Long showSeatId;
    private String seatNumber;
    private String seatTier;
    private BigDecimal ticketPrice;
    private String qrCodeToken;
    private String status;

    public TicketDTO() {
    }

    public TicketDTO(Long ticketId, Long showSeatId, String seatNumber, String seatTier,
                     BigDecimal ticketPrice, String qrCodeToken, String status) {
        this.ticketId = ticketId;
        this.showSeatId = showSeatId;
        this.seatNumber = seatNumber;
        this.seatTier = seatTier;
        this.ticketPrice = ticketPrice;
        this.qrCodeToken = qrCodeToken;
        this.status = status;
    }

    public Long getTicketId() {
        return ticketId;
    }

    public void setTicketId(Long ticketId) {
        this.ticketId = ticketId;
    }

    public Long getShowSeatId() {
        return showSeatId;
    }

    public void setShowSeatId(Long showSeatId) {
        this.showSeatId = showSeatId;
    }

    public String getSeatNumber() {
        return seatNumber;
    }

    public void setSeatNumber(String seatNumber) {
        this.seatNumber = seatNumber;
    }

    public String getSeatTier() {
        return seatTier;
    }

    public void setSeatTier(String seatTier) {
        this.seatTier = seatTier;
    }

    public BigDecimal getTicketPrice() {
        return ticketPrice;
    }

    public void setTicketPrice(BigDecimal ticketPrice) {
        this.ticketPrice = ticketPrice;
    }

    public String getQrCodeToken() {
        return qrCodeToken;
    }

    public void setQrCodeToken(String qrCodeToken) {
        this.qrCodeToken = qrCodeToken;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long ticketId;
        private Long showSeatId;
        private String seatNumber;
        private String seatTier;
        private BigDecimal ticketPrice;
        private String qrCodeToken;
        private String status;

        public Builder ticketId(Long ticketId) {
            this.ticketId = ticketId;
            return this;
        }

        public Builder showSeatId(Long showSeatId) {
            this.showSeatId = showSeatId;
            return this;
        }

        public Builder seatNumber(String seatNumber) {
            this.seatNumber = seatNumber;
            return this;
        }

        public Builder seatTier(String seatTier) {
            this.seatTier = seatTier;
            return this;
        }

        public Builder ticketPrice(BigDecimal ticketPrice) {
            this.ticketPrice = ticketPrice;
            return this;
        }

        public Builder qrCodeToken(String qrCodeToken) {
            this.qrCodeToken = qrCodeToken;
            return this;
        }

        public Builder status(String status) {
            this.status = status;
            return this;
        }

        public TicketDTO build() {
            return new TicketDTO(ticketId, showSeatId, seatNumber, seatTier, ticketPrice, qrCodeToken, status);
        }
    }
}
