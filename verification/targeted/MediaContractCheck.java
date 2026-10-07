import com.moviereservation.common.MediaUrls;
import com.moviereservation.modules.payment.model.*;
public class MediaContractCheck {
 public static void main(String[] args){
  int count=0;
  for(String value:new String[]{"https://example.com/poster.jpg","http://example.com/trailer.mp4","https://www.youtube.com/watch?v=abc","https://vimeo.com/123"}){if(!MediaUrls.optional(value).equals(value))throw new AssertionError(value);count++;}
  for(String value:new String[]{null,"","  "}){if(!MediaUrls.optional(value).isEmpty())throw new AssertionError();count++;}
  for(String value:new String[]{"javascript:alert(1)","file:///tmp/movie","data:text/html,hello","https://user:password@example.com/a","https:///missing-host","https://example.com/"+"x".repeat(500)}){try{MediaUrls.optional(value);throw new AssertionError(value);}catch(IllegalArgumentException expected){count++;}}
  var payment=Payment.builder().streamingPurchaseId(7L).paymentMethod(PaymentMethod.ONLINE_CARD).paymentStatus(PaymentStatus.APPROVED).build();
  if(payment.getBookingId()!=null || payment.getStreamingPurchaseId()!=7L)throw new AssertionError();count++;
  System.out.println(count+" Java media/payment contract checks passed (no Spring or SQL Server).");
 }
}
