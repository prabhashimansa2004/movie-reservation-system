package com.moviereservation.common;
import java.sql.*;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import com.moviereservation.common.exception.*;
public final class JdbcWrites {
 public static long insert(JdbcTemplate db,String sql,Object... args){
  var key=new GeneratedKeyHolder();
  db.update(c->{var ps=c.prepareStatement(sql,Statement.RETURN_GENERATED_KEYS);for(int i=0;i<args.length;i++) ps.setObject(i+1,args[i]);return ps;},key);
  if(key.getKey()==null) throw new IllegalStateException("Database did not return the generated ID");
  return key.getKey().longValue();
 }
 public static String text(Map<String,Object> b,String key){Object v=b.get(key);return v==null?"":v.toString().trim();}
 public static String required(Map<String,Object> b,String key,int max){String s=text(b,key);if(s.isBlank()||s.length()>max)throw new BadRequestException(key+" is required (maximum "+max+" characters).");return s;}
 public static void found(int count){if(count==0)throw new ResourceNotFoundException("Record not found.");}
 public static Map<String,Object> one(JdbcTemplate db,String sql,Object... args){var list=db.queryForList(sql,args);if(list.isEmpty())throw new ResourceNotFoundException("Record not found.");return list.get(0);}
}
