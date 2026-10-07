package com.moviereservation.modules.booking.service.impl;

import com.moviereservation.common.exception.BadRequestException;
import com.moviereservation.common.exception.ResourceNotFoundException;
import com.moviereservation.common.exception.SeatUnavailableException;
import com.moviereservation.modules.booking.dto.BookingHistoryResponse;
import com.moviereservation.modules.booking.dto.ReservationRequest;
import com.moviereservation.modules.booking.dto.ReservationResponse;
import com.moviereservation.modules.booking.dto.TicketDTO;
import com.moviereservation.modules.booking.model.Booking;
import com.moviereservation.modules.booking.model.BookingStatus;
import com.moviereservation.modules.booking.model.ShowSeat;
import com.moviereservation.modules.booking.model.Ticket;
import com.moviereservation.modules.booking.repository.BookingRepository;
import com.moviereservation.modules.booking.service.BookingService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class BookingServiceImpl implements BookingService {

    private static final Logger log = LoggerFactory.getLogger(BookingServiceImpl.class);

    private final BookingRepository bookingRepository;

    private final com.moviereservation.modules.payment.service.PaymentService payments;
    private final org.springframework.jdbc.core.JdbcTemplate db;
    public BookingServiceImpl(BookingRepository bookingRepository, com.moviereservation.modules.payment.service.PaymentService payments,org.springframework.jdbc.core.JdbcTemplate db) {
        this.payments=payments;this.db=db;
        this.bookingRepository = bookingRepository;
    }

    /**
     * Reserves seats atomically.
     * Uses Isolation.READ_COMMITTED and pessimistic SELECT ... FOR UPDATE in repository to prevent double booking.
     */
    @Override
    @Transactional(isolation = Isolation.READ_COMMITTED, rollbackFor = Exception.class)
    public ReservationResponse reserveSeats(ReservationRequest request) {
        log.info("Starting reservation process for user: {}, show: {}, seats: {}",
                request.getUserId(), request.getShowId(), request.getSeatIds());

        if(request.getSeatIds().size()>8 || request.getSeatIds().stream().distinct().count()!=request.getSeatIds().size()) throw new BadRequestException("Select 1–8 different seats.");
        var start=db.queryForObject("SELECT start_time FROM shows WHERE show_id=? AND status='SCHEDULED'",java.sql.Timestamp.class,request.getShowId());
        if(start==null || !start.toLocalDateTime().isAfter(LocalDateTime.now()))throw new BadRequestException("This show has already started or is not scheduled.");
        if("BANK_TRANSFER".equals(request.getPaymentMethod())) request.setPaymentMethod("BANK_SLIP");
        if(!java.util.List.of("ONLINE_CARD","BANK_SLIP").contains(request.getPaymentMethod()))throw new BadRequestException("Invalid payment method.");
        // 1. Lock and retrieve seats atomically using raw SQL 'FOR UPDATE'
        List<ShowSeat> showSeats = bookingRepository.lockAndFetchShowSeats(request.getShowId(), request.getSeatIds());

        if (showSeats.size() != request.getSeatIds().size()) {
            throw new BadRequestException("One or more selected seat IDs do not exist for this show.");
        }

        // 2. Validate seat availability (Double-booking prevention)
        List<String> unavailableSeats = showSeats.stream()
                .filter(seat -> !"AVAILABLE".equalsIgnoreCase(seat.getStatus()))
                .map(ShowSeat::getSeatNumber)
                .collect(Collectors.toList());

        if (!unavailableSeats.isEmpty()) {
            throw new SeatUnavailableException("Reservation conflict: The following seat(s) are already booked or reserved: "
                    + String.join(", ", unavailableSeats));
        }

        // 3. Compute base pricing
        BigDecimal totalAmount = showSeats.stream()
                .map(ShowSeat::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // 4. Calculate promo discount if applicable
        BigDecimal discountAmount = BigDecimal.ZERO;
        if (request.getPromoCode() != null && !request.getPromoCode().trim().isEmpty()) {
            discountAmount = bookingRepository.calculatePromoDiscount(request.getPromoCode().trim(), totalAmount)
                    .orElseThrow(()->new BadRequestException("Invalid or expired promotion code."));
        }

        if(request.getPromoCode()!=null && !request.getPromoCode().isBlank()){
            if(db.update("UPDATE promotions SET usage_count=usage_count+1 WHERE promo_code=? AND usage_count<usage_limit",request.getPromoCode().trim())==0)throw new BadRequestException("Promotion usage limit reached.");
        }
        BigDecimal finalAmount = totalAmount.subtract(discountAmount);
        if (finalAmount.compareTo(BigDecimal.ZERO) < 0) {
            finalAmount = BigDecimal.ZERO;
        }

        // 5. Generate a booking transaction reference (card processing remains a demo).
        String transactionId = "TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        // 6. Persist Booking record
        Booking booking = Booking.builder()
                .userId(request.getUserId())
                .showId(request.getShowId())
                .totalAmount(totalAmount)
                .discountAmount(discountAmount)
                .finalAmount(finalAmount)
                .bookingStatus(BookingStatus.PENDING)
                .paymentMethod(request.getPaymentMethod())
                .transactionId(request.getPromoCode())
                .build();

        Long bookingId = bookingRepository.saveBooking(booking);
        log.info("Booking record created successfully with ID: {}", bookingId);

        // 7. Update seat status to 'RESERVED'
        bookingRepository.updateShowSeatsStatus(request.getShowId(), request.getSeatIds(), "RESERVED");

        // 8. Generate Tickets and individual QR code tokens
        List<Ticket> tickets = new ArrayList<>();
        List<TicketDTO> ticketDTOs = new ArrayList<>();

        for (ShowSeat ss : showSeats) {
            String qrToken = "TKT-B" + bookingId + "-S" + ss.getSeatId() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
            
            Ticket ticket = Ticket.builder()
                    .bookingId(bookingId)
                    .showSeatId(ss.getShowSeatId())
                    .qrCodeToken(qrToken)
                    .ticketPrice(ss.getPrice())
                    .status("VALID")
                    .build();
            tickets.add(ticket);

            ticketDTOs.add(TicketDTO.builder()
                    .showSeatId(ss.getShowSeatId())
                    .seatNumber(ss.getSeatNumber())
                    .seatTier(ss.getTier().name())
                    .ticketPrice(ss.getPrice())
                    .qrCodeToken(qrToken)
                    .status("VALID")
                    .build());
        }

        bookingRepository.saveTickets(tickets);

        // Payment and reservation commit together; a failed slip/payment insert rolls everything back.
        var payment=new com.moviereservation.modules.payment.dto.CheckoutPaymentRequest();
        payment.setBookingId(bookingId);
        payment.setPaymentMethod(com.moviereservation.modules.payment.model.PaymentMethod.valueOf(request.getPaymentMethod()));
        payment.setSlipImageUrl(request.getSlipImageUrl());
        payment.setTransactionReference(request.getTransactionReference());
        payments.processCheckout(payment);
        // 9. Build and return response
        String movieTitle = bookingRepository.getMovieTitleByShowId(request.getShowId());
        String hallName = bookingRepository.getHallNameByShowId(request.getShowId());

        return ReservationResponse.builder()
                .bookingId(bookingId)
                .userId(request.getUserId())
                .showId(request.getShowId())
                .movieTitle(movieTitle)
                .hallName(hallName)
                .startTime(start.toLocalDateTime())
                .totalAmount(totalAmount)
                .discountAmount(discountAmount)
                .finalAmount(finalAmount)
                .bookingStatus("BANK_SLIP".equals(request.getPaymentMethod())?"PENDING":"CONFIRMED")
                .paymentMethod(request.getPaymentMethod())
                .transactionId(transactionId)
                .tickets(ticketDTOs)
                .createdAt(LocalDateTime.now())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingHistoryResponse> getUserBookingHistory(Long userId) {
        List<BookingHistoryResponse> history = bookingRepository.findBookingsByUserId(userId);
        
        // Enrich each booking with tickets
        for (BookingHistoryResponse item : history) {
            List<TicketDTO> tickets = bookingRepository.findTicketsByBookingId(item.getBookingId());
            item.setTickets(tickets);
        }

        return history;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void cancelBooking(Long bookingId) {
        Booking booking = bookingRepository.findBookingById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + bookingId));

        if (BookingStatus.CANCELLED == booking.getBookingStatus()) {
            throw new BadRequestException("Booking #" + bookingId + " is already cancelled.");
        }

        // Mark booking as cancelled
        bookingRepository.cancelBooking(bookingId);

        // Release seats back to available and cancel tickets
        bookingRepository.releaseSeatsByBookingId(bookingId);
        log.info("Booking #{} cancelled and seats successfully released.", bookingId);
    }
}
