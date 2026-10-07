package com.moviereservation.modules.auth.controller;
import com.moviereservation.common.*;
import com.moviereservation.common.exception.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import jakarta.servlet.http.HttpServletRequest;
import java.util.*;
@RestController
@RequestMapping("/api/users/me")
public class ProfileController {
 private final JdbcTemplate db;
 public ProfileController(JdbcTemplate db){this.db=db;}
 @GetMapping public ApiResponse<Map<String,Object>> me(){
  return ApiResponse.ok("Profile",JdbcWrites.one(db,"SELECT u.user_id AS id,u.name,u.email,u.role,COALESCE(p.phone_number,'') AS phone,COALESCE(p.city,'') AS city,COALESCE(p.preferred_genres,'') AS preferredGenres FROM users u LEFT JOIN customer_profiles p ON p.user_id=u.user_id WHERE u.user_id=? AND u.is_active=1",CurrentUser.id()));
 }
 @PutMapping @Transactional public ApiResponse<Map<String,Object>> update(@RequestBody Map<String,Object> b){
  long id=CurrentUser.id();
  String name=JdbcWrites.required(b,"name",120),email=JdbcWrites.required(b,"email",100);
  if(!email.contains("@"))throw new BadRequestException("Enter a valid email.");
  db.update("UPDATE users SET name=?,email=?,updated_at=CURRENT_TIMESTAMP WHERE user_id=?",name,email,id);
  int count=db.update("UPDATE customer_profiles SET phone_number=?,city=?,updated_at=CURRENT_TIMESTAMP WHERE user_id=?",JdbcWrites.text(b,"phone"),JdbcWrites.text(b,"city"),id);
  if(count==0)db.update("INSERT INTO customer_profiles(user_id,phone_number,city) VALUES(?,?,?)",id,JdbcWrites.text(b,"phone"),JdbcWrites.text(b,"city"));
  return me();
 }
 @DeleteMapping @Transactional public ApiResponse<String> delete(HttpServletRequest request){
  long id=CurrentUser.id();
  if(db.queryForObject("SELECT COUNT(*) FROM bookings WHERE user_id=? AND booking_status<>'CANCELLED'",Integer.class,id)>0)
   throw new BadRequestException("Cancel your reservations before deleting the account.");
  db.update("DELETE FROM support_replies WHERE user_id=?",id);
  db.update("DELETE FROM users WHERE user_id=?",id);
  request.getSession().invalidate();
  return ApiResponse.ok("Account deleted","");
 }
}
