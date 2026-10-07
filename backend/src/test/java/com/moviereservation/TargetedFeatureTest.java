package com.moviereservation;

import com.moviereservation.common.MediaUrls;
import com.moviereservation.modules.streaming.repository.StreamingPurchaseRepository;
import com.moviereservation.modules.streaming.service.StreamingAccessService;
import com.moviereservation.modules.payment.service.impl.PaymentServiceImpl;
import com.moviereservation.modules.payment.repository.PaymentRepository;
import com.moviereservation.modules.payment.model.*;
import com.moviereservation.modules.payment.dto.*;
import com.moviereservation.modules.booking.repository.BookingRepository;
import com.moviereservation.common.exception.BadRequestException;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import org.mockito.ArgumentCaptor;
import java.math.BigDecimal;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class TargetedFeatureTest {
 @Test void validatesMediaWithoutFetchingExternalContent(){
  assertEquals("",MediaUrls.optional(null));
  assertEquals("",MediaUrls.optional("  "));
  assertEquals("https://www.youtube.com/watch?v=abc",MediaUrls.optional("https://www.youtube.com/watch?v=abc"));
  for(String url:List.of("javascript:alert(1)","data:text/html,bad","file:///tmp/movie","https://user:password@example.com/x","not a url","https://example.com/"+"x".repeat(500)))assertThrows(IllegalArgumentException.class,()->MediaUrls.optional(url));
 }
 @Test void missingPurchaseDeniesAccess(){
  var repo=mock(StreamingPurchaseRepository.class);var access=new StreamingAccessService(repo);
  assertEquals(403,assertThrows(ResponseStatusException.class,()->access.requirePurchase(9,10)).getStatusCode().value());
  when(repo.purchased(9,10)).thenReturn(true);assertDoesNotThrow(()->access.requirePurchase(9,10));
  assertThrows(ResponseStatusException.class,()->access.requirePurchase(8,10));
 }
 @Test void placeholderMediaCannotBeSold(){
  assertFalse(StreamingAccessService.playable(null));assertFalse(StreamingAccessService.playable("https://cdn.cineverse.com/movie.mp4"));
  assertFalse(StreamingAccessService.playable("javascript:bad"));assertTrue(StreamingAccessService.playable("https://example.com/movie.mp4"));
 }
 @Test void demoCardUsesServerPriceAndRecordsApprovedPayment(){
  var payments=mock(PaymentRepository.class);var purchases=mock(StreamingPurchaseRepository.class);
  when(purchases.movie(10)).thenReturn(Map.of("streamable",true,"streaming_price",new BigDecimal("1200.00"),"media_url","https://example.com/test.mp4"));
  when(purchases.lockPurchase(9,10)).thenReturn(30L);when(purchases.status(9,10)).thenReturn("NOT_PURCHASED");when(payments.createPayment(any())).thenReturn(40L);
  var service=new PaymentServiceImpl(payments,mock(BookingRepository.class),purchases);
  var request=new CheckoutPaymentRequest();request.setPaymentMethod(PaymentMethod.ONLINE_CARD);request.setAmount(BigDecimal.ONE);request.setBookingId(999L);
  assertEquals(true,service.purchaseStreaming(9,10,request).get("purchased"));
  var captured=ArgumentCaptor.forClass(Payment.class);verify(payments).createPayment(captured.capture());
  assertEquals(new BigDecimal("1200.00"),captured.getValue().getAmount());assertEquals(30L,captured.getValue().getStreamingPurchaseId());assertNull(captured.getValue().getBookingId());assertEquals(PaymentStatus.APPROVED,captured.getValue().getPaymentStatus());
 }
 @Test void pendingOrApprovedPurchaseDoesNotCreateAnotherPayment(){
  for(String status:List.of("PENDING","APPROVED")){
   var payments=mock(PaymentRepository.class);var purchases=mock(StreamingPurchaseRepository.class);
   when(purchases.movie(10)).thenReturn(Map.of());when(purchases.lockPurchase(9,10)).thenReturn(30L);when(purchases.status(9,10)).thenReturn(status);
   var service=new PaymentServiceImpl(payments,mock(BookingRepository.class),purchases);
   assertEquals(status,service.purchaseStreaming(9,10,new CheckoutPaymentRequest()).get("status"));verifyNoInteractions(payments);
  }
 }
 @Test void receiptStaysPendingAndRequiresValidReceipt(){
  var payments=mock(PaymentRepository.class);var purchases=mock(StreamingPurchaseRepository.class);
  when(purchases.movie(10)).thenReturn(Map.of("streamable",true,"streaming_price",BigDecimal.TEN,"media_url","https://example.com/test.mp4"));
  when(purchases.lockPurchase(9,10)).thenReturn(30L);when(purchases.status(9,10)).thenReturn("NOT_PURCHASED");when(payments.createPayment(any())).thenReturn(40L);
  var service=new PaymentServiceImpl(payments,mock(BookingRepository.class),purchases);
  var request=new CheckoutPaymentRequest();request.setPaymentMethod(PaymentMethod.BANK_SLIP);
  assertThrows(BadRequestException.class,()->service.purchaseStreaming(9,10,request));
  request.setSlipImageUrl("data:image/png;base64,aGVsbG8=");assertEquals(false,service.purchaseStreaming(9,10,request).get("purchased"));
  var captured=ArgumentCaptor.forClass(Payment.class);verify(payments).createPayment(captured.capture());assertEquals(PaymentStatus.PENDING,captured.getValue().getPaymentStatus());
 }
 @Test void approvingStreamingDoesNotModifyBookings(){
  var payments=mock(PaymentRepository.class);var bookings=mock(BookingRepository.class);
  when(payments.findById(40L)).thenReturn(Optional.of(Payment.builder().paymentId(40L).streamingPurchaseId(30L).paymentStatus(PaymentStatus.PENDING).paymentMethod(PaymentMethod.BANK_SLIP).amount(BigDecimal.TEN).build()));
  var service=new PaymentServiceImpl(payments,bookings,mock(StreamingPurchaseRepository.class));
  var request=new VerifyPaymentRequest();request.setPaymentId(40L);request.setStaffUserId(2L);request.setStatus(PaymentStatus.APPROVED);
  assertEquals(PaymentStatus.APPROVED,service.verifyPayment(request).getPaymentStatus());verify(payments).updatePaymentStatus(40L,PaymentStatus.APPROVED,2L);verifyNoInteractions(bookings);
 }
}
