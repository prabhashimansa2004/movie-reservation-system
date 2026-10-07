package com.moviereservation.modules.promotion.controller;

import com.moviereservation.common.ApiResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/promotions")

public class PromotionController {

    private static final Logger log = LoggerFactory.getLogger(PromotionController.class);
    private final JdbcTemplate jdbcTemplate;

    public PromotionController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAllPromotions() {
        String sql = "SELECT promo_id AS id, promo_code AS code, description AS title, " +
                "LOWER(discount_type) AS type, discount_value AS discount, " +
                "min_booking_amount AS minSpend, max_discount_amount AS maxDiscount, " +
                "is_stackable AS isStackable, is_active AS active, banner, CONVERT(VARCHAR(10), valid_from, 120) AS startsOn, " +
                "CONVERT(VARCHAR(10), valid_until, 120) AS endsOn " +
                "FROM promotions ORDER BY promo_id DESC";
        List<Map<String, Object>> promos = jdbcTemplate.queryForList(sql);
        return ResponseEntity.ok(ApiResponse.ok("Promotions retrieved", promos));
    }

    @GetMapping("/validate/{code}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> validateCode(@PathVariable String code) {
        String sql = "SELECT promo_id AS id, promo_code AS code, description AS title, " +
                "LOWER(discount_type) AS type, discount_value AS discount, " +
                "min_booking_amount AS minSpend, max_discount_amount AS maxDiscount, is_stackable AS isStackable, is_active AS active " +
                "FROM promotions WHERE LOWER(promo_code) = LOWER(?) AND is_active = 1 " +
                "AND CURRENT_TIMESTAMP BETWEEN valid_from AND valid_until AND usage_count < usage_limit";
        List<Map<String, Object>> list = jdbcTemplate.queryForList(sql, code);
        if (list.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Promo code is invalid or expired"));
        }
        return ResponseEntity.ok(ApiResponse.ok("Promo code valid", list.get(0)));
    }

    @PostMapping
    @org.springframework.transaction.annotation.Transactional
    public ApiResponse<Map<String,Object>> createPromotion(@RequestBody Map<String,Object>b){
        long id=com.moviereservation.common.JdbcWrites.insert(jdbcTemplate,"INSERT INTO promotions(promo_code,description,discount_type,discount_value,valid_from,valid_until) VALUES(?,?,'PERCENTAGE',0,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)",com.moviereservation.common.JdbcWrites.required(b,"code",30).toUpperCase(),com.moviereservation.common.JdbcWrites.text(b,"title"));
        updatePromotion(id,b);
        return ApiResponse.ok("Promotion saved",Map.of("id",id));
    }
    @PutMapping("/{id}")
    public ApiResponse<Map<String,Object>> updatePromotion(@PathVariable long id,@RequestBody Map<String,Object>b){
        String type="percentage".equals(b.get("type"))?"PERCENTAGE":"FIXED_AMOUNT";
        double value=((Number)b.get("discount")).doubleValue();
        if(value<0 || (type.equals("PERCENTAGE")&&value>100))throw new IllegalArgumentException("Invalid discount");
        var start=java.time.LocalDate.parse(b.get("startsOn").toString()).atStartOfDay();
        var end=java.time.LocalDate.parse(b.get("endsOn").toString()).atTime(23,59,59);
        if(end.isBefore(start))throw new IllegalArgumentException("End date must follow start date");
        com.moviereservation.common.JdbcWrites.found(jdbcTemplate.update("UPDATE promotions SET promo_code=?,description=?,discount_type=?,discount_value=?,min_booking_amount=?,is_stackable=?,valid_from=?,valid_until=?,is_active=?,banner=? WHERE promo_id=?",b.get("code").toString().toUpperCase().trim(),b.get("title"),type,value,b.getOrDefault("minSpend",0),Boolean.TRUE.equals(b.get("isStackable")),Timestamp.valueOf(start),Timestamp.valueOf(end),Boolean.TRUE.equals(b.get("active")),Boolean.TRUE.equals(b.get("banner")),id));
        return ApiResponse.ok("Promotion updated",Map.of("id",id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deletePromotion(@PathVariable Long id) {
        int deleted = jdbcTemplate.update("DELETE FROM promotions WHERE promo_id = ?", id);
        if (deleted > 0) {
            log.info("Deleted promotion id={} from database", id);
            return ResponseEntity.ok(ApiResponse.ok("Promotion deleted", "Deleted promo ID: " + id));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Promotion not found"));
    }
}
