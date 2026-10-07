package com.moviereservation.config;
import jakarta.servlet.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
@Component
public class SessionGuard implements HandlerInterceptor {
 public boolean preHandle(HttpServletRequest r,HttpServletResponse s,Object handler) throws Exception {
  String path=r.getRequestURI(); boolean read="GET".equals(r.getMethod());
  if("OPTIONS".equals(r.getMethod()) || !path.startsWith("/api/")) return true;
  if(path.startsWith("/api/auth/") && !path.endsWith("/session")) return true;
  if(read && (path.matches("/api/movies(/\\d+)?") || path.matches("/api/movies/\\d+/(reviews|showtimes)") || path.equals("/api/reviews") || path.startsWith("/api/showtimes") || path.equals("/api/halls") || path.equals("/api/theatres") || path.startsWith("/api/promotions") || path.equals("/api/support/faqs"))) return true;
  HttpSession session=r.getSession(false);
  if(session==null || session.getAttribute("userId")==null){s.setStatus(401);s.setContentType("application/json");s.getWriter().write("{\"success\":false,\"message\":\"Please sign in.\"}");return false;}
  String role=String.valueOf(session.getAttribute("role"));
  boolean staffPath=path.startsWith("/api/manager") || path.startsWith("/api/counter") || path.equals("/api/payments/verify") || path.equals("/api/payments/pending");
  boolean catalogueWrite=!read && (path.matches("/api/movies(/\\d+)?") || path.startsWith("/api/halls") || path.startsWith("/api/showtimes") || path.startsWith("/api/promotions"));
  if((staffPath || catalogueWrite) && "CUSTOMER".equals(role)){s.setStatus(403);s.setContentType("application/json");s.getWriter().write("{\"success\":false,\"message\":\"Staff access required.\"}");return false;}
  return true;
 }
}
