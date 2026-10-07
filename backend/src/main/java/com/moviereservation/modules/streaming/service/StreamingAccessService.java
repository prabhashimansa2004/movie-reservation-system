package com.moviereservation.modules.streaming.service;
import com.moviereservation.modules.streaming.repository.StreamingPurchaseRepository;
import com.moviereservation.common.exception.BadRequestException;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;
@Service
public class StreamingAccessService {
 private final StreamingPurchaseRepository purchases;
 public StreamingAccessService(StreamingPurchaseRepository purchases){this.purchases=purchases;}
 public void requirePurchase(long user,long movie){
  if(!purchases.purchased(user,movie))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Purchase streaming access before watching or downloading this movie.");
 }
 public Map<String,Object> access(long user,long movie){
  var row=purchases.movie(movie);String status=purchases.status(user,movie);
  var result=new HashMap<String,Object>();
  result.put("purchased","APPROVED".equals(status));result.put("status",status);
  result.put("price",row.get("streaming_price"));result.put("streamable",Boolean.TRUE.equals(row.get("streamable")));
  result.put("available",Boolean.TRUE.equals(row.get("streamable")) && row.get("streaming_price")!=null && playable(row.get("media_url")));
  return result;
 }
 public static boolean playable(Object url){
  if(url==null || url.toString().isBlank() || url.toString().contains("cdn.cineverse.com"))return false;
  try{
   var value=com.moviereservation.common.MediaUrls.optional(url);
   if(value.isEmpty()) return false;
   var host=java.net.URI.create(value).getHost();
   // Trailer/watch pages are metadata, not downloadable full-movie media.
   if(host!=null && (host.equalsIgnoreCase("youtube.com") || host.endsWith(".youtube.com") || host.equalsIgnoreCase("youtu.be") || host.equalsIgnoreCase("vimeo.com") || host.endsWith(".vimeo.com") || host.equalsIgnoreCase("imdb.com") || host.endsWith(".imdb.com"))) return false;
   return true;
  }catch(Exception e){return false;}
 }
}
