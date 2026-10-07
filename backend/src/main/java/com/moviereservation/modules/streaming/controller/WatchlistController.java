package com.moviereservation.modules.streaming.controller;
import com.moviereservation.common.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
@RestController
@RequestMapping("/api/watchlists")
public class WatchlistController {
 private final JdbcTemplate db;
 public WatchlistController(JdbcTemplate db){this.db=db;}
 private void own(long id){JdbcWrites.one(db,"SELECT playlist_id FROM playlists WHERE playlist_id=? AND user_id=?",id,CurrentUser.id());}
 @GetMapping public ApiResponse<List<Map<String,Object>>> list(){
  var rows=db.queryForList("SELECT playlist_id AS id,name FROM playlists WHERE user_id=? ORDER BY playlist_id",CurrentUser.id());
  for(var row:rows)row.put("movieIds",db.queryForList("SELECT movie_id FROM playlist_items WHERE playlist_id=?",Long.class,row.get("id")));
  return ApiResponse.ok("Watchlists",rows);
 }
 @PostMapping public ApiResponse<Map<String,Object>> create(@RequestBody Map<String,Object>b){long id=JdbcWrites.insert(db,"INSERT INTO playlists(user_id,name) VALUES(?,?)",CurrentUser.id(),JdbcWrites.required(b,"name",120));return ApiResponse.ok("Watchlist created",Map.of("id",id));}
 @PutMapping("/{id}") public ApiResponse<String> rename(@PathVariable long id,@RequestBody Map<String,Object>b){own(id);db.update("UPDATE playlists SET name=? WHERE playlist_id=?",JdbcWrites.required(b,"name",120),id);return ApiResponse.ok("Watchlist renamed","");}
 @DeleteMapping("/{id}") @Transactional public ApiResponse<String> delete(@PathVariable long id){own(id);db.update("DELETE FROM playlists WHERE playlist_id=?",id);sync();return ApiResponse.ok("Watchlist deleted","");}
 @PostMapping("/{id}/items") @Transactional public ApiResponse<String> add(@PathVariable long id,@RequestBody Map<String,Object>b){own(id);long movieId=Long.parseLong(b.get("movieId").toString());db.update("INSERT INTO playlist_items(playlist_id,movie_id) SELECT ?,? WHERE NOT EXISTS(SELECT 1 FROM playlist_items WHERE playlist_id=? AND movie_id=?)",id,movieId,id,movieId);sync();return ApiResponse.ok("Movie saved","");}
 @DeleteMapping("/{id}/items/{movieId}") @Transactional public ApiResponse<String> remove(@PathVariable long id,@PathVariable long movieId){own(id);db.update("DELETE FROM playlist_items WHERE playlist_id=? AND movie_id=?",id,movieId);sync();return ApiResponse.ok("Movie removed","");}
 // Keep the existing recommendation signal table synchronized with named playlists.
 private void sync(){long uid=CurrentUser.id();db.update("DELETE FROM watchlist WHERE user_id=?",uid);db.update("INSERT INTO watchlist(user_id,movie_id) SELECT DISTINCT ?,i.movie_id FROM playlist_items i JOIN playlists p ON p.playlist_id=i.playlist_id WHERE p.user_id=?",uid,uid);db.update("DELETE FROM watchlists WHERE user_id=?",uid);db.update("INSERT INTO watchlists(user_id,movie_id) SELECT user_id,movie_id FROM watchlist WHERE user_id=?",uid);}
}
