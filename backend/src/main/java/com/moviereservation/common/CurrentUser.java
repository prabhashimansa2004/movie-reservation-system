package com.moviereservation.common;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
public final class CurrentUser {
    private static HttpSession session() {
        var attrs=(ServletRequestAttributes)RequestContextHolder.currentRequestAttributes();
        var s=attrs.getRequest().getSession(false);
        if(s==null || s.getAttribute("userId")==null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Please sign in.");
        return s;
    }
    public static long id(){return ((Number)session().getAttribute("userId")).longValue();}
    public static String role(){return String.valueOf(session().getAttribute("role"));}
    public static boolean staff(){return !"CUSTOMER".equals(role());}
    public static void requireRoles(String... roles){
        if(!java.util.Arrays.asList(roles).contains(role())) throw new ResponseStatusException(HttpStatus.FORBIDDEN,"This action requires an authorized staff account.");
    }
    public static void owner(long id){if(id!=id()) throw new ResponseStatusException(HttpStatus.FORBIDDEN,"This record belongs to another account.");}
}
