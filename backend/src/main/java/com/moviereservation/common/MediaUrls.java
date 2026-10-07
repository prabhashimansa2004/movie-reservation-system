package com.moviereservation.common;
import java.net.URI;
public final class MediaUrls {
 private MediaUrls() {}
 public static String optional(Object value) {
  String text=value==null?"":value.toString().trim();
  if(text.isEmpty())return "";
  try {
   URI uri=new URI(text);
   if(text.length()>500 || !("https".equalsIgnoreCase(uri.getScheme()) || "http".equalsIgnoreCase(uri.getScheme())) || uri.getHost()==null || uri.getUserInfo()!=null)throw new IllegalArgumentException();
   return text;
  } catch(Exception e){throw new IllegalArgumentException("Media URLs must be valid http:// or https:// addresses, at most 500 characters, without embedded credentials.");}
 }
}
