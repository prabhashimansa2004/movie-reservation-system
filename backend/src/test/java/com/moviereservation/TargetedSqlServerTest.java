package com.moviereservation;

import com.fasterxml.jackson.databind.*;
import com.moviereservation.common.JdbcWrites;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import javax.sql.DataSource;
import java.net.*;
import java.net.http.*;
import java.time.*;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

/** Opt-in HTTP + real SQL Server tests. Never run this against the working database. */
@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT)
@EnabledIfEnvironmentVariable(named="TEST_DB_URL",matches=".+")
class TargetedSqlServerTest {
 @LocalServerPort int port;
 @Autowired JdbcTemplate db;
 @Autowired DataSource source;
 final ObjectMapper json=new ObjectMapper();
 @DynamicPropertySource static void database(DynamicPropertyRegistry p){
  String url=System.getenv("TEST_DB_URL");
  if(url==null || !url.toLowerCase().contains("databasename=movie_reservation_test;"))throw new IllegalArgumentException("Use a separate database named movie_reservation_test; never the working database.");
  p.add("spring.datasource.url",()->url);
  p.add("spring.datasource.username",()->System.getenv().getOrDefault("TEST_DB_USERNAME","sa"));
  p.add("spring.datasource.password",()->System.getenv("TEST_DB_PASSWORD"));
 }
 HttpClient client(){return HttpClient.newBuilder().cookieHandler(new CookieManager(null,CookiePolicy.ACCEPT_ALL)).build();}
 JsonNode call(HttpClient c,String method,String path,Object body,int status)throws Exception{
  var request=HttpRequest.newBuilder(URI.create("http://localhost:"+port+"/api"+path)).header("Content-Type","application/json").method(method,body==null?HttpRequest.BodyPublishers.noBody():HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))).build();
  var response=c.send(request,HttpResponse.BodyHandlers.ofString());
  assertEquals(status,response.statusCode(),method+" "+path+": "+response.body());return json.readTree(response.body()).path("data");
 }
 @Test void completeTargetedFlowsAndReservationRegression()throws Exception{
  String suffix=UUID.randomUUID().toString().substring(0,8),password="TestOnly-42!";
  var staff=client();var customer=client();var other=client();var guest=client();
  for(String name:List.of("manager","customer","other"))call(guest,"POST","/auth/register/customer",Map.of("name",name,"email",name+suffix+"@example.test","password",password,"phoneNumber","0771234567","preferredGenres","Drama"),201);
  db.update("UPDATE users SET role='THEATRE_MANAGER' WHERE email=?","manager"+suffix+"@example.test");
  call(staff,"POST","/auth/login",Map.of("email","manager"+suffix+"@example.test","password",password),200);
  call(customer,"POST","/auth/login",Map.of("email","customer"+suffix+"@example.test","password",password),200);
  call(other,"POST","/auth/login",Map.of("email","other"+suffix+"@example.test","password",password),200);
  long uid=db.queryForObject("SELECT user_id FROM users WHERE email=?",Long.class,"customer"+suffix+"@example.test");
  long theatre=db.queryForObject("SELECT TOP 1 theatre_id FROM theatres",Long.class);
  var hall=new HashMap<String,Object>(Map.of("name","Test hall "+suffix,"theatreId",theatre,"totalRows",4,"totalCols",4,"screenType","2D"));
  long hallId=call(staff,"POST","/halls",hall,201).path("id").asLong();
  long seat=db.queryForObject("SELECT MIN(seat_id) FROM seats WHERE hall_id=?",Long.class,hallId);
  hall.put("name","Updated hall "+suffix);hall.put("totalCols",5);call(staff,"PUT","/halls/"+hallId,hall,200);
  assertEquals(20,db.queryForObject("SELECT seating_capacity FROM screen_halls WHERE hall_id=?",Integer.class,hallId));
  assertEquals(1,db.queryForObject("SELECT COUNT(*) FROM seats WHERE seat_id=? AND hall_id=?",Integer.class,seat,hallId));
  call(customer,"PUT","/halls/"+hallId,hall,403);
  var movie=new HashMap<String,Object>(Map.of("title","Test movie "+suffix,"synopsis","Test description","genre","Drama","durationMins",90,"releaseDate","2026-01-01","language","English","certificate","PG","streamable",true,"streamingPrice",500));
  long mid=call(staff,"POST","/movies",movie,201).path("id").asLong();
  assertTrue(call(guest,"GET","/movies/"+mid,null,200).path("posterUrl").asText("").isEmpty());
  movie.put("posterUrl","https://example.com/poster.jpg");movie.put("trailerUrl","https://www.youtube.com/watch?v=example");call(staff,"PUT","/movies/"+mid,movie,200);
  assertEquals(movie.get("trailerUrl"),db.queryForObject("SELECT trailer_url FROM movies WHERE movie_id=?",String.class,mid));
  movie.put("trailerUrl","javascript:alert(1)");call(staff,"PUT","/movies/"+mid,movie,400);movie.put("trailerUrl","https://www.youtube.com/watch?v=example");
  String date=LocalDate.now().plusDays(10).toString();
  var show=new HashMap<String,Object>(Map.of("movieId",mid,"hallId",hallId,"date",date,"startTime","12:00","endTime","14:00","priceMultiplier",1));
  long sid=call(staff,"POST","/showtimes",show,201).path("id").asLong();
  show.put("startTime","15:00");show.put("endTime","17:00");show.put("priceMultiplier",1.5);call(staff,"PUT","/showtimes/"+sid,show,200);
  assertEquals(15,db.queryForObject("SELECT DATEPART(hour,start_time) FROM shows WHERE show_id=?",Integer.class,sid));
  assertEquals(0,new java.math.BigDecimal("1275.00").compareTo(db.queryForObject("SELECT MIN(price) FROM show_seats WHERE show_id=?",java.math.BigDecimal.class,sid)));
  call(customer,"PUT","/showtimes/"+sid,show,403);call(staff,"POST","/showtimes",show,400);
  hall.put("totalRows",5);call(staff,"PUT","/halls/"+hallId,hall,400);hall.put("totalRows",4);call(staff,"PUT","/halls/"+hallId,hall,200);
  var ticket=new HashMap<String,Object>(Map.of("subject","Issue","category","Other","priority","low","message","Initial message"));
  long tid=call(customer,"POST","/support/tickets",ticket,200).path("id").asLong();
  ticket.put("subject","Updated issue");call(customer,"PUT","/support/tickets/"+tid,ticket,200);
  assertEquals("Updated issue",db.queryForObject("SELECT subject FROM support_tickets WHERE ticket_id=?",String.class,tid));
  call(other,"PUT","/support/tickets/"+tid,ticket,403);call(other,"DELETE","/support/tickets/"+tid,null,403);
  // Test both sides of the boundary without waiting; only this test-created row changes.
  db.update("UPDATE support_tickets SET created_at=DATEADD(second,-1790,CURRENT_TIMESTAMP) WHERE ticket_id=?",tid);call(customer,"PUT","/support/tickets/"+tid,ticket,200);
  db.update("UPDATE support_tickets SET created_at=DATEADD(minute,-30,CURRENT_TIMESTAMP) WHERE ticket_id=?",tid);call(customer,"PUT","/support/tickets/"+tid,ticket,403);
  call(customer,"DELETE","/support/tickets/"+tid,null,200);assertEquals(0,db.queryForObject("SELECT COUNT(*) FROM support_tickets WHERE ticket_id=?",Integer.class,tid));
  call(guest,"GET","/stream/"+mid,null,401);call(customer,"GET","/stream/"+mid,null,403);
  call(customer,"POST","/streaming/download",Map.of("movieId",mid,"qualityTier","Source"),403);
  call(customer,"POST","/stream/"+mid+"/progress",Map.of("seconds",60),403);
  // A URL fixture tests API authorization only; this is not a real media playback test.
  db.update("INSERT INTO media_streams(movie_id,stream_url) VALUES(?,?)",mid,"https://example.com/test-video.mp4");
  assertFalse(call(customer,"GET","/stream/"+mid+"/access",null,200).path("purchased").asBoolean());
  var paid=call(customer,"POST","/payments/streaming/"+mid,Map.of("paymentMethod","ONLINE_CARD","amount",1,"userId",999),200);
  assertTrue(paid.path("purchased").asBoolean());
  long paymentId=paid.path("paymentId").asLong();
  assertEquals(0,new java.math.BigDecimal("500").compareTo(db.queryForObject("SELECT amount FROM payments WHERE payment_id=?",java.math.BigDecimal.class,paymentId)));
  call(customer,"POST","/payments/streaming/"+mid,Map.of("paymentMethod","ONLINE_CARD"),200);
  assertEquals(1,db.queryForObject("SELECT COUNT(*) FROM payments p JOIN streaming_purchases sp ON sp.purchase_id=p.streaming_purchase_id WHERE sp.user_id=? AND sp.movie_id=?",Integer.class,uid,mid));
  call(customer,"GET","/stream/"+mid,null,200);call(customer,"POST","/streaming/download",Map.of("movieId",mid,"qualityTier","Source"),200);
  call(customer,"POST","/stream/"+mid+"/progress",Map.of("seconds",60),200);
  call(customer,"POST","/auth/logout",null,200);call(customer,"GET","/stream/"+mid,null,401);
  call(customer,"POST","/auth/login",Map.of("email","customer"+suffix+"@example.test","password",password),200);assertTrue(call(customer,"GET","/stream/"+mid+"/access",null,200).path("purchased").asBoolean());
  call(other,"GET","/stream/"+mid,null,403);
  var slip=call(other,"POST","/payments/streaming/"+mid,Map.of("paymentMethod","BANK_SLIP","slipImageUrl","data:image/png;base64,aGVsbG8="),200);long slipId=slip.path("paymentId").asLong();
  call(other,"GET","/stream/"+mid,null,403);call(other,"POST","/streaming/download",Map.of("movieId",mid),403);
  call(other,"PUT","/counter/slips/"+slipId+"/verify",Map.of("status","APPROVED"),403);
  assertTrue(call(staff,"GET","/counter/slips/pending",null,200).toString().contains("Online streaming"));
  call(staff,"PUT","/counter/slips/"+slipId+"/verify",Map.of("status","REJECTED"),200);call(other,"GET","/stream/"+mid,null,403);
  slip=call(other,"POST","/payments/streaming/"+mid,Map.of("paymentMethod","BANK_SLIP","slipImageUrl","data:image/png;base64,aGVsbG8="),200);slipId=slip.path("paymentId").asLong();
  call(staff,"PUT","/counter/slips/"+slipId+"/verify",Map.of("status","APPROVED"),200);call(other,"GET","/stream/"+mid,null,200);
  call(staff,"PUT","/counter/slips/"+slipId+"/verify",Map.of("status","APPROVED"),400);
  // Existing cinema payment still points to a booking; no streaming target.
  var booking=call(customer,"POST","/bookings/reserve",Map.of("userId",uid,"showId",sid,"seatIds",List.of(seat),"paymentMethod","ONLINE_CARD"),201);
  assertTrue(booking.path("bookingId").asLong()>0);call(staff,"PUT","/showtimes/"+sid,show,400);
  long review=call(customer,"POST","/movies/"+mid+"/reviews",Map.of("rating",5,"title","Test","body","Saved review"),200).path("id").asLong();
  call(customer,"PUT","/reviews/"+review,Map.of("rating",4,"title","Updated","body","Updated review"),200);call(customer,"DELETE","/reviews/"+review,null,200);
  // Repeat migration: successful purchases and linked payment rows must survive.
  new ResourceDatabasePopulator(new ClassPathResource("migration-targeted-features.sql")).execute(source);
  assertTrue(call(customer,"GET","/stream/"+mid+"/access",null,200).path("purchased").asBoolean());
 }
}
