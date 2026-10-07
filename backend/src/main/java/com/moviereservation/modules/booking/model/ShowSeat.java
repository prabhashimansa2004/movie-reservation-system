package com.moviereservation.modules.booking.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ShowSeat {
    private Long showSeatId;
    private Long showId;
    private Long seatId;
    private String seatNumber;
    private String rowChar;
    private Integer colNum;
    private SeatTier tier;
    private String status; // AVAILABLE, LOCKED, RESERVED, MAINTENANCE
    private BigDecimal price;
    private LocalDateTime lockedAt;

    public ShowSeat() {
    }

    public ShowSeat(Long showSeatId, Long showId, Long seatId, String seatNumber,
                    String rowChar, Integer colNum, SeatTier tier, String status,
                    BigDecimal price, LocalDateTime lockedAt) {
        this.showSeatId = showSeatId;
        this.showId = showId;
        this.seatId = seatId;
        this.seatNumber = seatNumber;
        this.rowChar = rowChar;
        this.colNum = colNum;
        this.tier = tier;
        this.status = status;
        this.price = price;
        this.lockedAt = lockedAt;
    }

    public Long getShowSeatId() {
        return showSeatId;
    }

    public void setShowSeatId(Long showSeatId) {
        this.showSeatId = showSeatId;
    }

    public Long getShowId() {
        return showId;
    }

    public void setShowId(Long showId) {
        this.showId = showId;
    }

    public Long getSeatId() {
        return seatId;
    }

    public void setSeatId(Long seatId) {
        this.seatId = seatId;
    }

    public String getSeatNumber() {
        return seatNumber;
    }

    public void setSeatNumber(String seatNumber) {
        this.seatNumber = seatNumber;
    }

    public String getRowChar() {
        return rowChar;
    }

    public void setRowChar(String rowChar) {
        this.rowChar = rowChar;
    }

    public Integer getColNum() {
        return colNum;
    }

    public void setColNum(Integer colNum) {
        this.colNum = colNum;
    }

    public SeatTier getTier() {
        return tier;
    }

    public void setTier(SeatTier tier) {
        this.tier = tier;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public LocalDateTime getLockedAt() {
        return lockedAt;
    }

    public void setLockedAt(LocalDateTime lockedAt) {
        this.lockedAt = lockedAt;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long showSeatId;
        private Long showId;
        private Long seatId;
        private String seatNumber;
        private String rowChar;
        private Integer colNum;
        private SeatTier tier;
        private String status;
        private BigDecimal price;
        private LocalDateTime lockedAt;

        public Builder showSeatId(Long showSeatId) {
            this.showSeatId = showSeatId;
            return this;
        }

        public Builder showId(Long showId) {
            this.showId = showId;
            return this;
        }

        public Builder seatId(Long seatId) {
            this.seatId = seatId;
            return this;
        }

        public Builder seatNumber(String seatNumber) {
            this.seatNumber = seatNumber;
            return this;
        }

        public Builder rowChar(String rowChar) {
            this.rowChar = rowChar;
            return this;
        }

        public Builder colNum(Integer colNum) {
            this.colNum = colNum;
            return this;
        }

        public Builder tier(SeatTier tier) {
            this.tier = tier;
            return this;
        }

        public Builder status(String status) {
            this.status = status;
            return this;
        }

        public Builder price(BigDecimal price) {
            this.price = price;
            return this;
        }

        public Builder lockedAt(LocalDateTime lockedAt) {
            this.lockedAt = lockedAt;
            return this;
        }

        public ShowSeat build() {
            return new ShowSeat(showSeatId, showId, seatId, seatNumber, rowChar, colNum, tier, status, price, lockedAt);
        }
    }
}
