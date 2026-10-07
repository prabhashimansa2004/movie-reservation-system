package com.moviereservation.modules.booking.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class BookingHistoryResponse {
    private Long bookingId;
    private Long showId;
    private String movieTitle;
    private String posterUrl;
    private String hallName;
    private String theatreName;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private BigDecimal finalAmount;
    private String bookingStatus;
    private String paymentMethod;
    private List<TicketDTO> tickets;
    private LocalDateTime createdAt;

    public BookingHistoryResponse() {
    }

    public BookingHistoryResponse(Long bookingId, Long showId, String movieTitle, String posterUrl,
                                  String hallName, String theatreName, LocalDateTime startTime,
                                  LocalDateTime endTime, BigDecimal finalAmount, String bookingStatus,
                                  String paymentMethod, List<TicketDTO> tickets, LocalDateTime createdAt) {
        this.bookingId = bookingId;
        this.showId = showId;
        this.movieTitle = movieTitle;
        this.posterUrl = posterUrl;
        this.hallName = hallName;
        this.theatreName = theatreName;
        this.startTime = startTime;
        this.endTime = endTime;
        this.finalAmount = finalAmount;
        this.bookingStatus = bookingStatus;
        this.paymentMethod = paymentMethod;
        this.tickets = tickets;
        this.createdAt = createdAt;
    }

    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }

    public Long getShowId() {
        return showId;
    }

    public void setShowId(Long showId) {
        this.showId = showId;
    }

    public String getMovieTitle() {
        return movieTitle;
    }

    public void setMovieTitle(String movieTitle) {
        this.movieTitle = movieTitle;
    }

    public String getPosterUrl() {
        return posterUrl;
    }

    public void setPosterUrl(String posterUrl) {
        this.posterUrl = posterUrl;
    }

    public String getHallName() {
        return hallName;
    }

    public void setHallName(String hallName) {
        this.hallName = hallName;
    }

    public String getTheatreName() {
        return theatreName;
    }

    public void setTheatreName(String theatreName) {
        this.theatreName = theatreName;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public LocalDateTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }

    public BigDecimal getFinalAmount() {
        return finalAmount;
    }

    public void setFinalAmount(BigDecimal finalAmount) {
        this.finalAmount = finalAmount;
    }

    public String getBookingStatus() {
        return bookingStatus;
    }

    public void setBookingStatus(String bookingStatus) {
        this.bookingStatus = bookingStatus;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public List<TicketDTO> getTickets() {
        return tickets;
    }

    public void setTickets(List<TicketDTO> tickets) {
        this.tickets = tickets;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long bookingId;
        private Long showId;
        private String movieTitle;
        private String posterUrl;
        private String hallName;
        private String theatreName;
        private LocalDateTime startTime;
        private LocalDateTime endTime;
        private BigDecimal finalAmount;
        private String bookingStatus;
        private String paymentMethod;
        private List<TicketDTO> tickets;
        private LocalDateTime createdAt;

        public Builder bookingId(Long bookingId) {
            this.bookingId = bookingId;
            return this;
        }

        public Builder showId(Long showId) {
            this.showId = showId;
            return this;
        }

        public Builder movieTitle(String movieTitle) {
            this.movieTitle = movieTitle;
            return this;
        }

        public Builder posterUrl(String posterUrl) {
            this.posterUrl = posterUrl;
            return this;
        }

        public Builder hallName(String hallName) {
            this.hallName = hallName;
            return this;
        }

        public Builder theatreName(String theatreName) {
            this.theatreName = theatreName;
            return this;
        }

        public Builder startTime(LocalDateTime startTime) {
            this.startTime = startTime;
            return this;
        }

        public Builder endTime(LocalDateTime endTime) {
            this.endTime = endTime;
            return this;
        }

        public Builder finalAmount(BigDecimal finalAmount) {
            this.finalAmount = finalAmount;
            return this;
        }

        public Builder bookingStatus(String bookingStatus) {
            this.bookingStatus = bookingStatus;
            return this;
        }

        public Builder paymentMethod(String paymentMethod) {
            this.paymentMethod = paymentMethod;
            return this;
        }

        public Builder tickets(List<TicketDTO> tickets) {
            this.tickets = tickets;
            return this;
        }

        public Builder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public BookingHistoryResponse build() {
            return new BookingHistoryResponse(bookingId, showId, movieTitle, posterUrl,
                    hallName, theatreName, startTime, endTime, finalAmount, bookingStatus,
                    paymentMethod, tickets, createdAt);
        }
    }
}
