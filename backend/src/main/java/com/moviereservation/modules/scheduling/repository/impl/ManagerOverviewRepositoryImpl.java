package com.moviereservation.modules.scheduling.repository.impl;
import com.moviereservation.modules.scheduling.repository.ManagerOverviewRepository;
import com.moviereservation.modules.scheduling.dto.ManagerOverviewDTO;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
@Repository
public class ManagerOverviewRepositoryImpl implements ManagerOverviewRepository {
 private final JdbcTemplate db;
 public ManagerOverviewRepositoryImpl(JdbcTemplate db){this.db=db;}
 public ManagerOverviewDTO getSystemOverview(){return ManagerOverviewDTO.builder()
 .totalRevenue(db.queryForObject("SELECT COALESCE(SUM(final_amount),0) FROM bookings WHERE booking_status='CONFIRMED'",BigDecimal.class))
 .confirmedBookingsCount(db.queryForObject("SELECT COUNT(*) FROM bookings WHERE booking_status='CONFIRMED'",Long.class))
 .totalTicketsIssued(db.queryForObject("SELECT COUNT(*) FROM tickets WHERE status='VALID'",Long.class))
 .totalDownloadsCount(db.queryForObject("SELECT COUNT(*) FROM downloads",Long.class))
 .pendingSlipsCount(db.queryForObject("SELECT COUNT(*) FROM payments WHERE status='PENDING'",Long.class))
 .hallOccupancyPercentage(db.queryForObject("SELECT COALESCE(100.0*SUM(CASE WHEN status='RESERVED' THEN 1 ELSE 0 END)/NULLIF(COUNT(*),0),0) FROM show_seats",Double.class))
 .activeMoviesCount(db.queryForObject("SELECT COUNT(*) FROM movies",Long.class))
 .totalCustomersCount(db.queryForObject("SELECT COUNT(*) FROM users WHERE role='CUSTOMER' AND is_active=1",Long.class)).build();}
}
