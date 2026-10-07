package com.moviereservation.modules.payment.service.impl;

import com.moviereservation.common.exception.BadRequestException;
import com.moviereservation.common.exception.ResourceNotFoundException;
import com.moviereservation.modules.booking.model.Booking;
import com.moviereservation.modules.booking.model.BookingStatus;
import com.moviereservation.modules.booking.repository.BookingRepository;
import com.moviereservation.modules.payment.dto.BankDetailsResponse;
import com.moviereservation.modules.payment.dto.CheckoutPaymentRequest;
import com.moviereservation.modules.payment.dto.PaymentResponse;
import com.moviereservation.modules.payment.dto.VerifyPaymentRequest;
import com.moviereservation.modules.payment.model.Payment;
import com.moviereservation.modules.payment.model.PaymentMethod;
import com.moviereservation.modules.payment.model.PaymentStatus;
import com.moviereservation.modules.payment.repository.PaymentRepository;
import com.moviereservation.modules.payment.service.PaymentService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class PaymentServiceImpl implements PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentServiceImpl.class);

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final com.moviereservation.modules.streaming.repository.StreamingPurchaseRepository streamingPurchases;

    public PaymentServiceImpl(PaymentRepository paymentRepository, BookingRepository bookingRepository, com.moviereservation.modules.streaming.repository.StreamingPurchaseRepository streamingPurchases) {
        this.paymentRepository = paymentRepository;
        this.bookingRepository = bookingRepository;
        this.streamingPurchases=streamingPurchases;
    }

    @Override
    public BankDetailsResponse getBankDetails() {
        return BankDetailsResponse.builder()
                .bankName("Commercial Bank of Ceylon")
                .accountName("CineVerse Cinemas (Pvt) Ltd")
                .accountNumber("DEMO — DO NOT TRANSFER")
                .branch("Colombo City Branch (044)")
                .swiftCode("CCEYLKX")
                .instructions("University demonstration only. Upload a test receipt; no real transfer or payment processing is configured.")
                .build();
    }

    @Override
    @Transactional
    public PaymentResponse processCheckout(CheckoutPaymentRequest request) {
        log.info("Processing checkout payment for booking_id={}, method={}", request.getBookingId(), request.getPaymentMethod());

        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + request.getBookingId()));

        if(booking.getBookingStatus()==BookingStatus.CANCELLED)throw new BadRequestException("This booking is cancelled.");
        if(paymentRepository.findByBookingId(booking.getBookingId()).isPresent())throw new BadRequestException("Payment already submitted.");
        PaymentStatus initialStatus;
        String message;
        String txnRef = request.getTransactionReference();

        if (request.getPaymentMethod() == PaymentMethod.ONLINE_CARD) {
            // Mock card authorization
            initialStatus = PaymentStatus.APPROVED;
            txnRef = (txnRef != null && !txnRef.isBlank()) ? txnRef : "CARD-TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            message = "Demo card payment recorded; no real card was charged.";
            
            // Confirm booking
            bookingRepository.updateStatus(booking.getBookingId(), BookingStatus.CONFIRMED);
        } else {
            // Bank slip upload requires counter verification
            if (request.getSlipImageUrl() == null || request.getSlipImageUrl().isBlank()) {
                throw new BadRequestException("Bank slip image URL is required for bank transfer payment.");
            }
            initialStatus = PaymentStatus.PENDING;
            txnRef = (txnRef != null && !txnRef.isBlank()) ? txnRef : "SLIP-TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            message = "Bank slip uploaded successfully. Awaiting counter staff verification.";
            
            // Set booking to PENDING
            bookingRepository.updateStatus(booking.getBookingId(), BookingStatus.PENDING);
        }

        Payment payment = Payment.builder()
                .bookingId(booking.getBookingId())
                .paymentMethod(request.getPaymentMethod())
                .paymentStatus(initialStatus)
                .slipImageUrl(request.getSlipImageUrl())
                .amount(booking.getFinalAmount())
                .transactionReference(txnRef)
                .build();

        Long paymentId = paymentRepository.createPayment(payment);

        return PaymentResponse.builder()
                .paymentId(paymentId)
                .bookingId(booking.getBookingId())
                .paymentMethod(request.getPaymentMethod())
                .paymentStatus(initialStatus)
                .slipImageUrl(request.getSlipImageUrl())
                .amount(payment.getAmount())
                .transactionReference(txnRef)
                .transactionDate(LocalDateTime.now())
                .message(message)
                .build();
    }

    @Override
    @Transactional(isolation=org.springframework.transaction.annotation.Isolation.SERIALIZABLE)
    public java.util.Map<String,Object> purchaseStreaming(long userId,long movieId,CheckoutPaymentRequest request) {
        var movie=streamingPurchases.movie(movieId);
        long purchaseId=streamingPurchases.lockPurchase(userId,movieId);
        String prior=streamingPurchases.status(userId,movieId);
        if("APPROVED".equals(prior) || "PENDING".equals(prior))return java.util.Map.of("status",prior,"purchaseId",purchaseId,"purchased","APPROVED".equals(prior));
        if(!Boolean.TRUE.equals(movie.get("streamable")) || movie.get("streaming_price")==null || !com.moviereservation.modules.streaming.service.StreamingAccessService.playable(movie.get("media_url")))throw new BadRequestException("This movie needs a streaming price and playable media before it can be purchased.");
        if(request.getPaymentMethod()==null)throw new BadRequestException("Choose a payment method.");
        boolean card=request.getPaymentMethod()==PaymentMethod.ONLINE_CARD;
        String slip=request.getSlipImageUrl();
        if(!card && (slip==null || !slip.matches("^data:(image/(png|jpeg)|application/pdf);base64,[A-Za-z0-9+/=\\r\\n]+$") || slip.length()>7*1024*1024))throw new BadRequestException("Upload a PNG, JPEG or PDF test receipt under 5 MB.");
        var status=card?PaymentStatus.APPROVED:PaymentStatus.PENDING;
        String ref=(card?"DEMO-STREAM-":"SLIP-STREAM-")+UUID.randomUUID();
        Long paymentId=paymentRepository.createPayment(Payment.builder().streamingPurchaseId(purchaseId).paymentMethod(request.getPaymentMethod()).paymentStatus(status).amount((java.math.BigDecimal)movie.get("streaming_price")).slipImageUrl(card?null:slip).transactionReference(ref).build());
        return java.util.Map.of("paymentId",paymentId,"purchaseId",purchaseId,"status",status.name(),"purchased",card,"message",card?"Demo payment recorded. No money was charged.":"Receipt saved. Streaming unlocks only after staff approval.");
    }

    @Override
    @Transactional
    public PaymentResponse verifyPayment(VerifyPaymentRequest request) {
        log.info("Verifying payment_id={}, status={} by staff_user_id={}", request.getPaymentId(), request.getStatus(), request.getStaffUserId());

        Payment payment = paymentRepository.findById(request.getPaymentId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with ID: " + request.getPaymentId()));

        if(payment.getPaymentStatus()!=PaymentStatus.PENDING)throw new BadRequestException("Payment has already been reviewed.");
        if(request.getStatus()!=PaymentStatus.APPROVED && request.getStatus()!=PaymentStatus.REJECTED)throw new BadRequestException("Choose APPROVED or REJECTED.");
        if(payment.getStreamingPurchaseId()!=null){
            paymentRepository.updatePaymentStatus(payment.getPaymentId(),request.getStatus(),request.getStaffUserId());
            return PaymentResponse.builder().paymentId(payment.getPaymentId()).paymentMethod(payment.getPaymentMethod()).paymentStatus(request.getStatus()).amount(payment.getAmount()).message("Streaming payment reviewed").build();
        }
        var booking=bookingRepository.findById(payment.getBookingId()).orElseThrow(()->new ResourceNotFoundException("Booking not found"));
        if(booking.getBookingStatus()==BookingStatus.CANCELLED)throw new BadRequestException("Cannot approve a cancelled booking.");
        paymentRepository.updatePaymentStatus(payment.getPaymentId(), request.getStatus(), request.getStaffUserId());

        if (request.getStatus() == PaymentStatus.APPROVED) {
            bookingRepository.updateStatus(payment.getBookingId(), BookingStatus.CONFIRMED);
        } else if (request.getStatus() == PaymentStatus.REJECTED) {
            bookingRepository.updateStatus(payment.getBookingId(), BookingStatus.CANCELLED);
            bookingRepository.releaseSeatsByBookingId(payment.getBookingId());
        }

        return PaymentResponse.builder()
                .paymentId(payment.getPaymentId())
                .bookingId(payment.getBookingId())
                .paymentMethod(payment.getPaymentMethod())
                .paymentStatus(request.getStatus())
                .slipImageUrl(payment.getSlipImageUrl())
                .amount(payment.getAmount())
                .transactionReference(payment.getTransactionReference())
                .transactionDate(payment.getTransactionDate())
                .message("Payment verified and marked as " + request.getStatus())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentResponse> getPendingPayments() {
        return paymentRepository.findPendingPayments().stream()
                .map(p -> PaymentResponse.builder()
                        .paymentId(p.getPaymentId())
                        .bookingId(p.getBookingId())
                        .paymentMethod(p.getPaymentMethod())
                        .paymentStatus(p.getPaymentStatus())
                        .slipImageUrl(p.getSlipImageUrl())
                        .amount(p.getAmount())
                        .transactionReference(p.getTransactionReference())
                        .transactionDate(p.getTransactionDate())
                        .message("Pending manual review")
                        .build())
                .collect(Collectors.toList());
    }
}
