import java.nio.file.*;
import java.net.*;
import javax.tools.ToolProvider;
public class RunMediaContractCheck {
 public static void main(String[] args)throws Exception{
  Path output=Files.createTempDirectory("cinema-contract-");
  String base="backend/src/main/java/com/moviereservation/";
  int result=ToolProvider.getSystemJavaCompiler().run(null,null,null,"-d",output.toString(),base+"common/MediaUrls.java",base+"modules/payment/model/Payment.java",base+"modules/payment/model/PaymentMethod.java",base+"modules/payment/model/PaymentStatus.java","verification/targeted/MediaContractCheck.java");
  if(result!=0)throw new AssertionError("Compilation failed");
  try(var loader=new URLClassLoader(new URL[]{output.toUri().toURL()})){loader.loadClass("MediaContractCheck").getMethod("main",String[].class).invoke(null,(Object)new String[0]);}
 }
}
