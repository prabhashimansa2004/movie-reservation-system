package com.moviereservation.modules.booking.controller;

import com.moviereservation.common.ApiResponse;
import com.moviereservation.modules.booking.dto.BookingHistoryResponse;
import com.moviereservation.modules.booking.dto.RefundResponse;
import com.moviereservation.modules.booking.dto.ReservationRequest;
import com.moviereservation.modules.booking.dto.ReservationResponse;
import com.moviereservation.modules.booking.service.BookingRefundService;
import com.moviereservation.modules.booking.service.BookingService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")

public class BookingController {

    private static final Logger log = LoggerFactory.getLogger(BookingController.class);

    private final BookingService bookingService;
    private final BookingRefundService bookingRefundService;

    private final org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    public BookingController(BookingService bookingService, BookingRefundService bookingRefundService, org.springframework.jdbc.core.JdbcTemplate jdbcTemplate) {
        this.bookingService = bookingService;
        this.bookingRefundService = bookingRefundService;
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAllBookings() {
        String sql = "SELECT b.booking_id AS id, b.booking_id AS bookingId, b.user_id AS userId, b.show_id AS showId, " +
                "b.total_amount AS total, b.final_amount AS finalAmount, b.booking_status AS status, " +
                "b.payment_method AS paymentMethod, s.movie_id AS movieId, b.created_at AS createdAt, " +
                "m.title AS movieTitle, s.start_time AS startTime, sh.hall_name AS hall, t.name AS theatre, " +
                "CONVERT(VARCHAR(10), s.start_time, 120) AS date, CONVERT(VARCHAR(5), s.start_time, 108) AS time " +
                "FROM bookings b " +
                "JOIN shows s ON b.show_id = s.show_id " +
                "JOIN movies m ON s.movie_id = m.movie_id " +
                "JOIN screen_halls sh ON s.hall_id = sh.hall_id " +
                "JOIN theatres t ON sh.theatre_id = t.theatre_id " +
                "ORDER BY b.booking_id DESC";
        boolean staff=com.moviereservation.common.CurrentUser.staff();
        if(!staff)sql=sql.replace("ORDER BY b.booking_id DESC","WHERE b.user_id=? ORDER BY b.booking_id DESC");
        List<Map<String,Object>> list=staff?jdbcTemplate.queryForList(sql):jdbcTemplate.queryForList(sql,com.moviereservation.common.CurrentUser.id());
        for(var b:list){
            b.put("reference","CV-"+b.get("id"));
            b.put("seats",jdbcTemplate.queryForList("SELECT s.seat_number FROM tickets t JOIN show_seats ss ON ss.show_seat_id=t.show_seat_id JOIN seats s ON s.seat_id=ss.seat_id WHERE t.booking_id=?",String.class,b.get("id")));
            var payments=jdbcTemplate.queryForList("SELECT payment_id AS id,slip_image_url AS slipUrl,status FROM payments WHERE booking_id=? ORDER BY payment_id DESC",b.get("id"));
            if(!payments.isEmpty()){b.put("paymentId",payments.get(0).get("id"));b.put("slipUrl",payments.get(0).get("slipUrl"));}
        }
        return ResponseEntity.ok(ApiResponse.ok("All bookings retrieved", list));
    }

    /**
     * POST /api/bookings & POST /api/bookings/reserve
     * Reserve selected seats and create tickets with QR code references.
     */
    @PostMapping(value = {"", "/reserve"})
    public ResponseEntity<ApiResponse<ReservationResponse>> reserveSeats(@Valid @RequestBody ReservationRequest request) {
        request.setUserId(com.moviereservation.common.CurrentUser.id());
        ReservationResponse response = bookingService.reserveSeats(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Seats successfully reserved and tickets generated.", response));
    }

    /**
     * GET /api/bookings/user/{userId}
     * Fetch user booking history with tickets and QR codes.
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<BookingHistoryResponse>>> getUserBookings(@PathVariable Long userId) {
        if(!com.moviereservation.common.CurrentUser.staff())com.moviereservation.common.CurrentUser.owner(userId);
        List<BookingHistoryResponse> history = bookingService.getUserBookingHistory(userId);
        return ResponseEntity.ok(ApiResponse.ok("Booking history retrieved successfully.", history));
    }

    /**
     * POST /api/bookings/{id}/cancel
     * Cancel reservation with automated dynamic refund calculation based on show proximity.
     */
    @PostMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<RefundResponse>> cancelAndRefund(
            @PathVariable("id") Long id,
            @RequestBody(required = false) Map<String, String> body) {
        String reason = body != null ? body.get("reason") : "Customer requested cancellation";
        log.info("REST: POST /api/bookings/{}/cancel reason={}", id, reason);
        checkOwner(id);
        RefundResponse response = bookingRefundService.cancelAndRefundBooking(id, reason);
        return ResponseEntity.ok(ApiResponse.ok("Booking cancelled and refund processed", response));
    }

    /**
     * DELETE /api/bookings/{id}
     * Cancel reservation and release seats.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<RefundResponse>> cancelBookingLegacy(@PathVariable("id") Long id) {
        log.info("REST: DELETE /api/bookings/{}", id);
        checkOwner(id);
        RefundResponse response = bookingRefundService.cancelAndRefundBooking(id, "Cancelled via DELETE");
        return ResponseEntity.ok(ApiResponse.ok("Booking #" + id + " cancelled and seats released successfully.", response));
    }

    private void checkOwner(long id){var uid=jdbcTemplate.queryForObject("SELECT user_id FROM bookings WHERE booking_id=?",Long.class,id);if(!com.moviereservation.common.CurrentUser.staff())com.moviereservation.common.CurrentUser.owner(uid);}
    @GetMapping("/{id}/e-ticket")
    public ApiResponse<List<Map<String,Object>>> ticket(@PathVariable long id){checkOwner(id);return ApiResponse.ok("Tickets",jdbcTemplate.queryForList("SELECT t.ticket_id AS id,t.qr_code_token AS token,t.status,s.seat_number AS seat FROM tickets t JOIN show_seats ss ON ss.show_seat_id=t.show_seat_id JOIN seats s ON s.seat_id=ss.seat_id WHERE t.booking_id=?",id));}
}
