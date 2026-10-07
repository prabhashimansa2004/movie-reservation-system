package com.moviereservation.modules.scheduling.controller;

import com.moviereservation.common.ApiResponse;
import com.moviereservation.modules.scheduling.pattern.strategy.PreviewScheduleConflictStrategy;
import com.moviereservation.modules.scheduling.pattern.strategy.TransactionalScheduleConflictStrategy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.web.bind.annotation.*;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/showtimes")

public class ShowtimeController {

    private static final Logger log = LoggerFactory.getLogger(ShowtimeController.class);
    private final JdbcTemplate jdbcTemplate;
    private final PreviewScheduleConflictStrategy previewConflictStrategy;
    private final TransactionalScheduleConflictStrategy transactionalConflictStrategy;

    public ShowtimeController(
            JdbcTemplate jdbcTemplate,
            PreviewScheduleConflictStrategy previewConflictStrategy,
            TransactionalScheduleConflictStrategy transactionalConflictStrategy) {
        this.jdbcTemplate = jdbcTemplate;
        this.previewConflictStrategy = previewConflictStrategy;
        this.transactionalConflictStrategy = transactionalConflictStrategy;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAllShowtimes() {
        String sql = "SELECT s.show_id AS id, s.movie_id AS movieId, s.hall_id AS hallId, " +
                "CONVERT(VARCHAR(10), s.start_time, 120) AS date, " +
                "CONVERT(VARCHAR(5), s.start_time, 108) AS startTime, " +
                "CONVERT(VARCHAR(5), s.end_time, 108) AS endTime, " +
                "s.price_multiplier AS priceMultiplier, (SELECT MIN(ss.price) FROM show_seats ss WHERE ss.show_id=s.show_id) AS price, s.status, " +
                "m.title AS movieTitle, m.poster_url AS posterUrl, sh.hall_name AS hallName, t.name AS theatre " +
                "FROM shows s " +
                "JOIN movies m ON s.movie_id = m.movie_id " +
                "JOIN screen_halls sh ON s.hall_id = sh.hall_id " +
                "JOIN theatres t ON sh.theatre_id = t.theatre_id " +
                "ORDER BY s.start_time ASC";
        List<Map<String, Object>> showtimes = jdbcTemplate.queryForList(sql);
        return ResponseEntity.ok(ApiResponse.ok("Showtimes retrieved successfully", showtimes));
    }

    @GetMapping("/{id}/seat-map")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getSeatMap(@PathVariable Long id) {
        String sql = "SELECT ss.show_seat_id AS showSeatId, ss.seat_id AS id, ss.status, ss.price, " +
                "s.seat_number AS number, s.row_char AS [row], s.col_num AS col, s.tier AS category " +
                "FROM show_seats ss " +
                "JOIN seats s ON ss.seat_id = s.seat_id " +
                "WHERE ss.show_id = ? " +
                "ORDER BY s.row_char ASC, s.col_num ASC";
        List<Map<String, Object>> seats = jdbcTemplate.queryForList(sql, id);
        return ResponseEntity.ok(ApiResponse.ok("Seat map retrieved", seats));
    }

    @PostMapping("/conflict-check")
    public ResponseEntity<ApiResponse<Map<String, Object>>> checkConflict(@RequestBody Map<String, Object> body) {
        Long hallId = Long.valueOf(body.get("hallId").toString());
        String dateStr = (String) body.get("date");
        String startTimeStr = (String) body.get("startTime");
        String endTimeStr = (String) body.get("endTime");

        LocalDateTime start = LocalDateTime.of(LocalDate.parse(dateStr), LocalTime.parse(startTimeStr));
        LocalDateTime end = LocalDateTime.of(LocalDate.parse(dateStr), LocalTime.parse(endTimeStr));

        boolean hasClash = previewConflictStrategy.hasConflict(hallId, null, start, end);

        return ResponseEntity.ok(ApiResponse.ok("Conflict check completed", Map.of("hasConflict", hasClash)));
    }

    @PostMapping
    @org.springframework.transaction.annotation.Transactional(isolation=org.springframework.transaction.annotation.Isolation.SERIALIZABLE)
    public ResponseEntity<ApiResponse<Map<String, Object>>> createShowtime(@RequestBody Map<String, Object> body) {
        validateFields(body);
        Long movieId = Long.valueOf(body.get("movieId").toString());
        Long hallId = Long.valueOf(body.get("hallId").toString());
        String dateStr = (String) body.get("date");
        String startTimeStr = (String) body.get("startTime");
        String endTimeStr = (String) body.get("endTime");
        Number priceMultiplier = (Number) body.getOrDefault("priceMultiplier", 1.0);

        LocalDateTime start = LocalDateTime.of(LocalDate.parse(dateStr), LocalTime.parse(startTimeStr));
        LocalDateTime end = LocalDateTime.of(LocalDate.parse(dateStr), LocalTime.parse(endTimeStr));

        validateSlot(null,hallId,start,end);
        if(!Double.isFinite(priceMultiplier.doubleValue()) || priceMultiplier.doubleValue()<=0 || priceMultiplier.doubleValue()>99)throw new IllegalArgumentException("Price multiplier must be positive");
        String sql = "INSERT INTO shows (movie_id, hall_id, start_time, end_time, price_multiplier, status) " +
                "VALUES (?, ?, ?, ?, ?, 'SCHEDULED')";

        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, movieId);
            ps.setLong(2, hallId);
            ps.setTimestamp(3, Timestamp.valueOf(start));
            ps.setTimestamp(4, Timestamp.valueOf(end));
            ps.setDouble(5, priceMultiplier.doubleValue());
            return ps;
        }, keyHolder);

        Number key = keyHolder.getKey();
        Long newShowId = key != null ? key.longValue() : null;

        // Populate show_seats for the newly scheduled show from hall seats
        if (newShowId != null) {
            String initSeatsSql = "INSERT INTO show_seats (show_id, seat_id, status, price) " +
                    "SELECT ?, seat_id, status, base_price * ? FROM seats WHERE hall_id = ?";
            jdbcTemplate.update(initSeatsSql, newShowId, priceMultiplier.doubleValue(), hallId);
        }

        log.info("Created new showtime in database with id={}", newShowId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Showtime created successfully in database", Map.of("id", newShowId)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deleteShowtime(@PathVariable Long id) {
        if(jdbcTemplate.queryForObject("SELECT COUNT(*) FROM bookings WHERE show_id=?",Integer.class,id)>0) throw new com.moviereservation.common.exception.BadRequestException("A show with bookings cannot be deleted.");
        int deleted = jdbcTemplate.update("DELETE FROM shows WHERE show_id = ?", id);
        if (deleted > 0) {
            log.info("Deleted showtime id={} from database", id);
            return ResponseEntity.ok(ApiResponse.ok("Showtime deleted", "Deleted showtime ID: " + id));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Showtime not found"));
    }

    private void validateFields(Map<String,Object> body) {
        try {
            long movie=Long.parseLong(body.get("movieId").toString());
            long hall=Long.parseLong(body.get("hallId").toString());
            var start=LocalDateTime.parse(body.get("date")+"T"+body.get("startTime"));
            var end=LocalDateTime.parse(body.get("date")+"T"+body.get("endTime"));
            if(movie<=0 || hall<=0 || !end.isAfter(start))throw new IllegalArgumentException();
        } catch(RuntimeException ex){throw new IllegalArgumentException("Choose a movie, hall, date and valid start/end times on the same day.");}
    }
    private void validateSlot(Long id,Long hall,LocalDateTime start,LocalDateTime end){
        if(jdbcTemplate.queryForObject("SELECT COUNT(*) FROM screen_halls WITH (UPDLOCK,HOLDLOCK) WHERE hall_id=? AND is_active=1",Integer.class,hall)==0)throw new IllegalArgumentException("Select an active hall.");
        if(!end.isAfter(start))throw new IllegalArgumentException("End time must be after start time.");
        if(transactionalConflictStrategy.hasConflict(hall,id,start,end))
          throw new com.moviereservation.common.exception.BadRequestException("This screening overlaps another show in the same hall.");
    }
    @PutMapping("/{id}")
    @org.springframework.transaction.annotation.Transactional(isolation=org.springframework.transaction.annotation.Isolation.SERIALIZABLE)
    public ApiResponse<Map<String,Object>> update(@PathVariable long id,@RequestBody Map<String,Object>b){
        validateFields(b);
        com.moviereservation.common.JdbcWrites.one(jdbcTemplate,"SELECT show_id FROM shows WITH (UPDLOCK,HOLDLOCK) WHERE show_id=?",id);
        if(jdbcTemplate.queryForObject("SELECT COUNT(*) FROM bookings WHERE show_id=?",Integer.class,id)>0)throw new com.moviereservation.common.exception.BadRequestException("A show with bookings cannot be rescheduled.");
        long hall=Long.parseLong(b.get("hallId").toString());
        var start=LocalDateTime.parse(b.get("date")+"T"+b.get("startTime"));var end=LocalDateTime.parse(b.get("date")+"T"+b.get("endTime"));
        double multiplier=((Number)b.getOrDefault("priceMultiplier",1)).doubleValue();
        if(!Double.isFinite(multiplier) || multiplier<=0 || multiplier>99)throw new IllegalArgumentException("Price multiplier must be positive");
        validateSlot(id,hall,start,end);
        jdbcTemplate.update("DELETE FROM seat_locks WHERE show_id=?",id);
        jdbcTemplate.update("DELETE FROM show_seats WHERE show_id=?",id);
        jdbcTemplate.update("UPDATE shows SET movie_id=?,hall_id=?,start_time=?,end_time=?,price_multiplier=? WHERE show_id=?",b.get("movieId"),hall,Timestamp.valueOf(start),Timestamp.valueOf(end),multiplier,id);
        jdbcTemplate.update("INSERT INTO show_seats(show_id,seat_id,status,price) SELECT ?,seat_id,status,base_price*? FROM seats WHERE hall_id=?",id,multiplier,hall);
        return ApiResponse.ok("Show updated",Map.of("id",id));
    }
}
