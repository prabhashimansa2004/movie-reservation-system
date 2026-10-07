package com.moviereservation.modules.streaming.controller;
import com.moviereservation.common.*;
import com.moviereservation.common.exception.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
@RestController
@RequestMapping("/api/stream")
public class PlaybackController {
 private final JdbcTemplate db;
 private final com.moviereservation.modules.streaming.service.StreamingAccessService access;
 public PlaybackController(JdbcTemplate db,com.moviereservation.modules.streaming.service.StreamingAccessService access){this.db=db;this.access=access;}
 @GetMapping("/{movieId}/access") public ApiResponse<Map<String,Object>> access(@PathVariable long movieId){return ApiResponse.ok("Streaming access",access.access(CurrentUser.id(),movieId));}
 @GetMapping("/history") public ApiResponse<List<Map<String,Object>>> history(){return ApiResponse.ok("History",db.queryForList("SELECT h.history_id AS id,h.movie_id AS movieId,h.progress_seconds AS seconds,h.completed,h.last_watched_at AS watchedAt,m.duration_minutes AS durationMins FROM watch_history h JOIN movies m ON m.movie_id=h.movie_id WHERE h.user_id=? ORDER BY h.last_watched_at DESC",CurrentUser.id()));}
 @GetMapping("/continue-watching") public ApiResponse<List<Map<String,Object>>> continuing(){return history();}
 @GetMapping("/{movieId}") public ApiResponse<Map<String,Object>> stream(@PathVariable long movieId){access.requirePurchase(CurrentUser.id(),movieId);var row=JdbcWrites.one(db,"SELECT s.stream_url AS url FROM media_streams s JOIN movies m ON m.movie_id=s.movie_id WHERE s.movie_id=? AND m.streamable=1",movieId);if(row.get("url").toString().contains("cdn.cineverse.com"))throw new BadRequestException("No playable media supplied. Configure a licensed media URL in media_streams.");return ApiResponse.ok("Stream",row);}
 @PostMapping("/{movieId}/progress") @Transactional(isolation=org.springframework.transaction.annotation.Isolation.SERIALIZABLE)
 public ApiResponse<String> progress(@PathVariable long movieId,@RequestBody Map<String,Object>b){
  long uid=CurrentUser.id();access.requirePurchase(uid,movieId);int duration=db.queryForObject("SELECT duration_minutes*60 FROM movies WHERE movie_id=?",Integer.class,movieId);
  int seconds=Math.max(0,Math.min(duration,((Number)b.get("seconds")).intValue()));
  int completed=seconds>=duration*0.95?1:0;
  int n=db.update("UPDATE watch_history SET progress_seconds=?,completed=?,last_watched_at=CURRENT_TIMESTAMP,watched_at=CURRENT_TIMESTAMP WHERE user_id=? AND movie_id=?",seconds,completed,uid,movieId);
  if(n==0)db.update("INSERT INTO watch_history(user_id,movie_id,progress_seconds,completed) VALUES(?,?,?,?)",uid,movieId,seconds,completed);
  return ApiResponse.ok("Playback position saved","");
 }
 @DeleteMapping("/history/{id}") public ApiResponse<String> remove(@PathVariable long id){JdbcWrites.found(db.update("DELETE FROM watch_history WHERE history_id=? AND user_id=?",id,CurrentUser.id()));return ApiResponse.ok("History entry deleted","");}
 @DeleteMapping("/history") public ApiResponse<String> clear(){db.update("DELETE FROM watch_history WHERE user_id=?",CurrentUser.id());return ApiResponse.ok("History cleared","");}
}
