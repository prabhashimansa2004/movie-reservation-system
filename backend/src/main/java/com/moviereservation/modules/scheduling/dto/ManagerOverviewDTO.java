package com.moviereservation.modules.scheduling.dto;

import java.math.BigDecimal;

public class ManagerOverviewDTO {
    private BigDecimal totalRevenue;
    private Long confirmedBookingsCount;
    private Long totalTicketsIssued;
    private Long totalDownloadsCount;
    private Long pendingSlipsCount;
    private Double hallOccupancyPercentage;
    private Long activeMoviesCount;
    private Long totalCustomersCount;

    public ManagerOverviewDTO() {}

    public ManagerOverviewDTO(BigDecimal totalRevenue, Long confirmedBookingsCount, Long totalTicketsIssued, Long totalDownloadsCount, Long pendingSlipsCount, Double hallOccupancyPercentage, Long activeMoviesCount, Long totalCustomersCount) {
        this.totalRevenue = totalRevenue;
        this.confirmedBookingsCount = confirmedBookingsCount;
        this.totalTicketsIssued = totalTicketsIssued;
        this.totalDownloadsCount = totalDownloadsCount;
        this.pendingSlipsCount = pendingSlipsCount;
        this.hallOccupancyPercentage = hallOccupancyPercentage;
        this.activeMoviesCount = activeMoviesCount;
        this.totalCustomersCount = totalCustomersCount;
    }

    public static Builder builder() {
        return new Builder();
    }

    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }

    public Long getConfirmedBookingsCount() { return confirmedBookingsCount; }
    public void setConfirmedBookingsCount(Long confirmedBookingsCount) { this.confirmedBookingsCount = confirmedBookingsCount; }

    public Long getTotalTicketsIssued() { return totalTicketsIssued; }
    public void setTotalTicketsIssued(Long totalTicketsIssued) { this.totalTicketsIssued = totalTicketsIssued; }

    public Long getTotalDownloadsCount() { return totalDownloadsCount; }
    public void setTotalDownloadsCount(Long totalDownloadsCount) { this.totalDownloadsCount = totalDownloadsCount; }

    public Long getPendingSlipsCount() { return pendingSlipsCount; }
    public void setPendingSlipsCount(Long pendingSlipsCount) { this.pendingSlipsCount = pendingSlipsCount; }

    public Double getHallOccupancyPercentage() { return hallOccupancyPercentage; }
    public void setHallOccupancyPercentage(Double hallOccupancyPercentage) { this.hallOccupancyPercentage = hallOccupancyPercentage; }

    public Long getActiveMoviesCount() { return activeMoviesCount; }
    public void setActiveMoviesCount(Long activeMoviesCount) { this.activeMoviesCount = activeMoviesCount; }

    public Long getTotalCustomersCount() { return totalCustomersCount; }
    public void setTotalCustomersCount(Long totalCustomersCount) { this.totalCustomersCount = totalCustomersCount; }

    public static class Builder {
        private BigDecimal totalRevenue;
        private Long confirmedBookingsCount;
        private Long totalTicketsIssued;
        private Long totalDownloadsCount;
        private Long pendingSlipsCount;
        private Double hallOccupancyPercentage;
        private Long activeMoviesCount;
        private Long totalCustomersCount;

        public Builder totalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; return this; }
        public Builder confirmedBookingsCount(Long confirmedBookingsCount) { this.confirmedBookingsCount = confirmedBookingsCount; return this; }
        public Builder totalTicketsIssued(Long totalTicketsIssued) { this.totalTicketsIssued = totalTicketsIssued; return this; }
        public Builder totalDownloadsCount(Long totalDownloadsCount) { this.totalDownloadsCount = totalDownloadsCount; return this; }
        public Builder pendingSlipsCount(Long pendingSlipsCount) { this.pendingSlipsCount = pendingSlipsCount; return this; }
        public Builder hallOccupancyPercentage(Double hallOccupancyPercentage) { this.hallOccupancyPercentage = hallOccupancyPercentage; return this; }
        public Builder activeMoviesCount(Long activeMoviesCount) { this.activeMoviesCount = activeMoviesCount; return this; }
        public Builder totalCustomersCount(Long totalCustomersCount) { this.totalCustomersCount = totalCustomersCount; return this; }

        public ManagerOverviewDTO build() {
            return new ManagerOverviewDTO(totalRevenue, confirmedBookingsCount, totalTicketsIssued, totalDownloadsCount, pendingSlipsCount, hallOccupancyPercentage, activeMoviesCount, totalCustomersCount);
        }
    }
}
