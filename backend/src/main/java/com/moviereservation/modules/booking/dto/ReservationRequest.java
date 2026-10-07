package com.moviereservation.modules.booking.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class ReservationRequest {

    @NotNull(message = "User ID is required")
    private Long userId;

    @NotNull(message = "Show ID is required")
    private Long showId;

    @NotEmpty(message = "At least one seat must be selected")
    private List<Long> seatIds;

    private String paymentMethod = "ONLINE_CARD";

    private String promoCode;
    private String slipImageUrl;
    private String transactionReference;
    public String getSlipImageUrl(){return slipImageUrl;}
    public void setSlipImageUrl(String value){slipImageUrl=value;}
    public String getTransactionReference(){return transactionReference;}
    public void setTransactionReference(String value){transactionReference=value;}


    public ReservationRequest() {
    }

    public ReservationRequest(Long userId, Long showId, List<Long> seatIds, String paymentMethod, String promoCode) {
        this.userId = userId;
        this.showId = showId;
        this.seatIds = seatIds;
        this.paymentMethod = paymentMethod != null ? paymentMethod : "ONLINE_CARD";
        this.promoCode = promoCode;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Long getShowId() {
        return showId;
    }

    public void setShowId(Long showId) {
        this.showId = showId;
    }

    public List<Long> getSeatIds() {
        return seatIds;
    }

    public void setSeatIds(List<Long> seatIds) {
        this.seatIds = seatIds;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getPromoCode() {
        return promoCode;
    }

    public void setPromoCode(String promoCode) {
        this.promoCode = promoCode;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long userId;
        private Long showId;
        private List<Long> seatIds;
        private String paymentMethod = "ONLINE_CARD";
        private String promoCode;

        public Builder userId(Long userId) {
            this.userId = userId;
            return this;
        }

        public Builder showId(Long showId) {
            this.showId = showId;
            return this;
        }

        public Builder seatIds(List<Long> seatIds) {
            this.seatIds = seatIds;
            return this;
        }

        public Builder paymentMethod(String paymentMethod) {
            this.paymentMethod = paymentMethod;
            return this;
        }

        public Builder promoCode(String promoCode) {
            this.promoCode = promoCode;
            return this;
        }

        public ReservationRequest build() {
            return new ReservationRequest(userId, showId, seatIds, paymentMethod, promoCode);
        }
    }
}
