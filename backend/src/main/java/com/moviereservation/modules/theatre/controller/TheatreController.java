package com.moviereservation.modules.theatre.controller;

import com.moviereservation.common.ApiResponse;
import com.moviereservation.modules.theatre.pattern.factory.SeatFactory;
import com.moviereservation.modules.theatre.pattern.factory.SeatSpec;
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
import java.util.List;
import java.util.Map;

@RestController

public class TheatreController {

    private static final Logger log = LoggerFactory.getLogger(TheatreController.class);
    private final JdbcTemplate jdbcTemplate;
    private final SeatFactory seatFactory;

    public TheatreController(JdbcTemplate jdbcTemplate, SeatFactory seatFactory) {
        this.jdbcTemplate = jdbcTemplate;
        this.seatFactory = seatFactory;
    }

    @GetMapping("/api/theatres")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getTheatres() {
        String sql = "SELECT theatre_id AS id, name, location, city, contact_number AS contactNumber, total_halls AS totalHalls FROM theatres";
        return ResponseEntity.ok(ApiResponse.ok("Theatres retrieved", jdbcTemplate.queryForList(sql)));
    }

    @GetMapping("/api/halls")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAllHalls() {
        String sql = "SELECT h.hall_id AS id, h.theatre_id AS theatreId, t.name AS theatre, " +
                "h.hall_name AS name, h.screen_type AS screenType, h.seating_capacity AS capacity, " +
                "h.total_rows AS totalRows, h.total_cols AS totalCols, h.is_active AS active " +
                "FROM screen_halls h " +
                "JOIN theatres t ON h.theatre_id = t.theatre_id " +
                "ORDER BY h.hall_id ASC";
        return ResponseEntity.ok(ApiResponse.ok("Halls retrieved", jdbcTemplate.queryForList(sql)));
    }

    @PostMapping("/api/halls")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<ApiResponse<Map<String, Object>>> createHall(@RequestBody Map<String, Object> body) {
        Long theatreId = Long.valueOf(body.getOrDefault("theatreId", 1).toString());
        String name = (String) body.getOrDefault("name", "New Screen Hall");
        String screenType = (String) body.getOrDefault("screenType", "IMAX Laser 3D");
        Number capacity = (Number) body.getOrDefault("capacity", 24);
        Number totalRows = (Number) body.getOrDefault("totalRows", 4);
        Number totalCols = (Number) body.getOrDefault("totalCols", 6);

        if(totalRows.intValue()<1 || totalRows.intValue()>26 || totalCols.intValue()<1 || totalCols.intValue()>40)throw new IllegalArgumentException("Rows must be 1–26 and columns 1–40");
        capacity=totalRows.intValue()*totalCols.intValue();
        final int seatCapacity=capacity.intValue();
        String sql = "INSERT INTO screen_halls (theatre_id, hall_name, seating_capacity, total_rows, total_cols, screen_type, is_active) " +
                "VALUES (?, ?, ?, ?, ?, ?, 1)";

        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, theatreId);
            ps.setString(2, name);
            ps.setInt(3, seatCapacity);
            ps.setInt(4, totalRows.intValue());
            ps.setInt(5, totalCols.intValue());
            ps.setString(6, screenType);
            return ps;
        }, keyHolder);

        Number key = keyHolder.getKey();
        Long newHallId = key != null ? key.longValue() : null;

        // Auto generate seats for new hall
        if (newHallId != null) {
            int rows = totalRows.intValue();
            int cols = totalCols.intValue();
            for (int r = 0; r < rows; r++) {
                for (int c = 1; c <= cols; c++) {
                    SeatSpec seat = seatFactory.createSeat(r, rows, c);
                    jdbcTemplate.update("INSERT INTO seats (hall_id, seat_number, row_char, col_num, tier, base_price) VALUES (?, ?, ?, ?, ?, ?)",
                            newHallId, seat.seatNumber(), seat.row(), seat.column(), seat.tier(), seat.basePrice());
                }
            }
        }

        log.info("Created new screen hall id={} in database", newHallId);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Hall created in database", Map.of("id", newHallId)));
    }

    @DeleteMapping("/api/halls/{id}")
    public ResponseEntity<ApiResponse<String>> deleteHall(@PathVariable Long id) {
        if(jdbcTemplate.queryForObject("SELECT COUNT(*) FROM shows WHERE hall_id=?",Integer.class,id)>0)throw new com.moviereservation.common.exception.BadRequestException("Remove this hall's shows before deleting the hall.");
        int deleted = jdbcTemplate.update("DELETE FROM screen_halls WHERE hall_id = ?", id);
        if (deleted > 0) {
            log.info("Deleted screen hall id={} from database", id);
            return ResponseEntity.ok(ApiResponse.ok("Hall deleted", "Deleted hall ID: " + id));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Hall not found"));
    }

    @GetMapping("/api/halls/{id}/seats")
    public ApiResponse<List<Map<String,Object>>> seats(@PathVariable long id){
        return ApiResponse.ok("Seat layout",jdbcTemplate.queryForList("SELECT seat_id AS id,row_char AS [row],col_num AS number,LOWER(tier) AS category,LOWER(status) AS status,base_price AS price FROM seats WHERE hall_id=? ORDER BY row_char,col_num",id));
    }
    @PutMapping("/api/halls/{id}")
    @org.springframework.transaction.annotation.Transactional(isolation=org.springframework.transaction.annotation.Isolation.SERIALIZABLE)
    public ApiResponse<String> edit(@PathVariable long id,@RequestBody Map<String,Object>b){
        var hall=com.moviereservation.common.JdbcWrites.one(jdbcTemplate,"SELECT total_rows,total_cols,theatre_id FROM screen_halls WITH (UPDLOCK,HOLDLOCK) WHERE hall_id=?",id);
        String name=com.moviereservation.common.JdbcWrites.required(b,"name",80);
        String screen=com.moviereservation.common.JdbcWrites.required(b,"screenType",50);
        int rows=Integer.parseInt(b.get("totalRows").toString()),cols=Integer.parseInt(b.get("totalCols").toString());
        long theatre=Long.parseLong(b.get("theatreId").toString());
        if(rows<1 || rows>26 || cols<1 || cols>40)throw new IllegalArgumentException("Rows must be 1–26 and columns 1–40.");
        boolean resize=rows!=((Number)hall.get("total_rows")).intValue() || cols!=((Number)hall.get("total_cols")).intValue();
        boolean move=theatre!=((Number)hall.get("theatre_id")).longValue();
        if((resize || move) && jdbcTemplate.queryForObject("SELECT COUNT(*) FROM shows WHERE hall_id=?",Integer.class,id)>0)
            throw new com.moviereservation.common.exception.BadRequestException("A hall with scheduled shows cannot change theatre or capacity. Its name and screen type can still be edited.");
        if(resize){
            jdbcTemplate.update("DELETE FROM seats WHERE hall_id=? AND (row_char>? OR col_num>?)",id,String.valueOf((char)('A'+rows-1)),cols);
            for(int r=0;r<rows;r++)for(int c=1;c<=cols;c++){
                SeatSpec seat=seatFactory.createSeat(r,rows,c);
                jdbcTemplate.update("INSERT INTO seats(hall_id,seat_number,row_char,col_num,tier,base_price) SELECT ?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM seats WHERE hall_id=? AND row_char=? AND col_num=?)",id,seat.seatNumber(),seat.row(),seat.column(),seat.tier(),seat.basePrice(),id,seat.row(),seat.column());
            }
        }
        jdbcTemplate.update("UPDATE screen_halls SET hall_name=?,screen_type=?,theatre_id=?,total_rows=?,total_cols=?,seating_capacity=? WHERE hall_id=?",name,screen,theatre,rows,cols,rows*cols,id);
        return ApiResponse.ok("Hall updated","");
    }
    @PutMapping("/api/halls/{id}/seats")
    @org.springframework.transaction.annotation.Transactional
    public ApiResponse<String> layout(@PathVariable long id,@RequestBody Map<String,List<Map<String,Object>>>b){
        for(var seat:b.get("seats")){
            long seatId=Long.parseLong(seat.get("id").toString());
            String tier=seat.get("category").toString().toUpperCase(),status=seat.get("status").toString().toUpperCase();
            if(!List.of("REGULAR","PREMIUM","VIP").contains(tier)||!List.of("AVAILABLE","RESERVED","MAINTENANCE").contains(status))throw new IllegalArgumentException("Invalid seat category or status");
            if(jdbcTemplate.queryForObject("SELECT COUNT(*) FROM tickets t JOIN show_seats ss ON ss.show_seat_id=t.show_seat_id WHERE ss.seat_id=? AND t.status='VALID'",Integer.class,seatId)>0)throw new com.moviereservation.common.exception.BadRequestException("This seat has an active ticket. Cancel the booking before changing it.");
            double price=seatFactory.priceForTier(tier);
            com.moviereservation.common.JdbcWrites.found(jdbcTemplate.update("UPDATE seats SET tier=?,status=?,base_price=? WHERE seat_id=? AND hall_id=?",tier,status,price,seatId,id));
            jdbcTemplate.update("UPDATE show_seats SET status=?,price=?*(SELECT price_multiplier FROM shows WHERE shows.show_id=show_seats.show_id) WHERE seat_id=? AND NOT EXISTS(SELECT 1 FROM tickets t WHERE t.show_seat_id=show_seats.show_seat_id AND t.status='VALID')",status,price,seatId);
        }
        return ApiResponse.ok("Seat layout saved","");
    }
}
