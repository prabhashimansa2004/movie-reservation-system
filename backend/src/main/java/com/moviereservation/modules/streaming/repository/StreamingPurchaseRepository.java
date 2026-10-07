package com.moviereservation.modules.streaming.repository;
import com.moviereservation.common.JdbcWrites;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import java.util.*;
@Repository
public class StreamingPurchaseRepository {
 private final JdbcTemplate db;
 public StreamingPurchaseRepository(JdbcTemplate db){this.db=db;}
 public Map<String,Object> movie(long id){return JdbcWrites.one(db,"SELECT movie_id,streamable,streaming_price,(SELECT stream_url FROM media_streams WHERE movie_id=movies.movie_id) AS media_url FROM movies WHERE movie_id=?",id);}
 public boolean purchased(long user,long movie){return db.queryForObject("SELECT COUNT(*) FROM streaming_purchases sp JOIN payments p ON p.streaming_purchase_id=sp.purchase_id WHERE sp.user_id=? AND sp.movie_id=? AND p.status='APPROVED'",Integer.class,user,movie)>0;}
 public String status(long user,long movie){var list=db.queryForList("SELECT TOP 1 p.status FROM streaming_purchases sp JOIN payments p ON p.streaming_purchase_id=sp.purchase_id WHERE sp.user_id=? AND sp.movie_id=? ORDER BY CASE WHEN p.status='APPROVED' THEN 0 ELSE 1 END,p.payment_id DESC",user,movie);return list.isEmpty()?"NOT_PURCHASED":list.get(0).get("status").toString();}
 public long lockPurchase(long user,long movie){
  var rows=db.queryForList("SELECT purchase_id FROM streaming_purchases WITH (UPDLOCK,HOLDLOCK) WHERE user_id=? AND movie_id=?",user,movie);
  return rows.isEmpty()?JdbcWrites.insert(db,"INSERT INTO streaming_purchases(user_id,movie_id) VALUES(?,?)",user,movie):((Number)rows.get(0).get("purchase_id")).longValue();
 }
}
