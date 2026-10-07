package com.moviereservation.modules.recommendation.controller;
import com.moviereservation.common.*;
import com.moviereservation.common.exception.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
@RestController
@RequestMapping("/api")
public class ReviewController {
 private final JdbcTemplate db;
 public ReviewController(JdbcTemplate db){this.db=db;}
 private static final String SELECT="SELECT r.review_id AS id,r.movie_id AS movieId,r.user_id AS userId,u.name AS author,r.rating,r.review_title AS title,COALESCE(r.review_text,r.feedback_text,'') AS body,r.created_at AS createdAt,CASE WHEN EXISTS(SELECT 1 FROM bookings b JOIN shows s ON s.show_id=b.show_id WHERE b.user_id=r.user_id AND s.movie_id=r.movie_id AND b.booking_status='CONFIRMED') THEN 1 ELSE 0 END AS isVerified FROM ratings_reviews r JOIN users u ON u.user_id=r.user_id";
 @GetMapping("/reviews") public ApiResponse<List<Map<String,Object>>> all(){return ApiResponse.ok("Reviews",db.queryForList(SELECT+" ORDER BY r.created_at DESC"));}
 @GetMapping("/movies/{movieId}/reviews") public ApiResponse<List<Map<String,Object>>> movie(@PathVariable long movieId){return ApiResponse.ok("Reviews",db.queryForList(SELECT+" WHERE r.movie_id=? ORDER BY r.created_at DESC",movieId));}
 private double rating(Map<String,Object>b){double n=Double.parseDouble(b.get("rating").toString());if(!Double.isFinite(n)||n<1||n>5)throw new BadRequestException("Rating must be between 1 and 5.");return n;}
 @PostMapping("/movies/{movieId}/reviews") @Transactional
 public ApiResponse<Map<String,Object>> create(@PathVariable long movieId,@RequestBody Map<String,Object>b){
  long id=JdbcWrites.insert(db,"INSERT INTO ratings_reviews(user_id,movie_id,rating,review_title,review_text,feedback_text) VALUES(?,?,?,?,?,?)",CurrentUser.id(),movieId,rating(b),JdbcWrites.text(b,"title"),JdbcWrites.required(b,"body",10000),JdbcWrites.text(b,"body"));
  return ApiResponse.ok("Review saved",Map.of("id",id));
 }
 @PutMapping("/reviews/{id}") @Transactional public ApiResponse<Map<String,Object>> update(@PathVariable long id,@RequestBody Map<String,Object>b){
  JdbcWrites.found(db.update("UPDATE ratings_reviews SET rating=?,review_title=?,review_text=?,feedback_text=?,updated_at=CURRENT_TIMESTAMP WHERE review_id=? AND user_id=?",rating(b),JdbcWrites.text(b,"title"),JdbcWrites.required(b,"body",10000),JdbcWrites.text(b,"body"),id,CurrentUser.id()));
  return ApiResponse.ok("Review updated",Map.of("id",id));
 }
 @DeleteMapping("/reviews/{id}") public ApiResponse<String> delete(@PathVariable long id){JdbcWrites.found(db.update("DELETE FROM ratings_reviews WHERE review_id=? AND user_id=?",id,CurrentUser.id()));return ApiResponse.ok("Review deleted","");}
}
