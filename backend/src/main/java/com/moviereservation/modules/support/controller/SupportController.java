package com.moviereservation.modules.support.controller;

import com.moviereservation.common.ApiResponse;
import com.moviereservation.common.CurrentUser;
import com.moviereservation.common.JdbcWrites;
import com.moviereservation.common.exception.BadRequestException;
import com.moviereservation.modules.support.pattern.observer.SupportTicketEvent;
import com.moviereservation.modules.support.pattern.observer.SupportTicketSubject;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/support")
public class SupportController {

    private final JdbcTemplate db;
    private final SupportTicketSubject ticketSubject;

    public SupportController(JdbcTemplate db, SupportTicketSubject ticketSubject) {
        this.db = db;
        this.ticketSubject = ticketSubject;
    }

    private void access(long id) {
        var row = JdbcWrites.one(db, "SELECT user_id FROM support_tickets WHERE ticket_id=?", id);
        if (!CurrentUser.staff()) {
            CurrentUser.owner(((Number) row.get("user_id")).longValue());
        }
    }

    @GetMapping("/tickets")
    public ApiResponse<List<Map<String, Object>>> list() {
        String sql = "SELECT ticket_id AS id,user_id AS userId,subject,category,priority,status,message,created_at AS createdAt," +
                "CASE WHEN created_at<=CURRENT_TIMESTAMP AND DATEADD(minute,30,created_at)>CURRENT_TIMESTAMP " +
                "THEN DATEDIFF_BIG(millisecond,CURRENT_TIMESTAMP,DATEADD(minute,30,created_at)) ELSE 0 END AS editRemainingMs " +
                "FROM support_tickets";
        return ApiResponse.ok(
                "Support tickets",
                CurrentUser.staff()
                        ? db.queryForList(sql + " ORDER BY ticket_id DESC")
                        : db.queryForList(sql + " WHERE user_id=? ORDER BY ticket_id DESC", CurrentUser.id()));
    }

    @PostMapping("/tickets")
    public ApiResponse<Map<String, Object>> create(@RequestBody Map<String, Object> body) {
        String priority = JdbcWrites.text(body, "priority");
        if (!List.of("low", "medium", "high").contains(priority)) {
            priority = "medium";
        }

        long id = JdbcWrites.insert(
                db,
                "INSERT INTO support_tickets(user_id,subject,category,priority,message) VALUES(?,?,?,?,?)",
                CurrentUser.id(),
                JdbcWrites.required(body, "subject", 200),
                JdbcWrites.required(body, "category", 80),
                priority,
                JdbcWrites.required(body, "message", 10000));

        ticketSubject.notifyObservers(new SupportTicketEvent(
                SupportTicketEvent.Type.CREATED, id, CurrentUser.id(), "Support ticket created"));
        return ApiResponse.ok("Ticket created", Map.of("id", id));
    }

    @PatchMapping("/tickets/{id}")
    public ApiResponse<String> status(@PathVariable long id, @RequestBody Map<String, Object> body) {
        CurrentUser.requireRoles("THEATRE_MANAGER", "TICKET_STAFF", "OPS_STAFF", "SUPPORT_STAFF");
        String status = JdbcWrites.text(body, "status");
        if (!List.of("open", "in_progress", "resolved").contains(status)) {
            throw new BadRequestException("Invalid ticket status.");
        }

        JdbcWrites.found(db.update("UPDATE support_tickets SET status=? WHERE ticket_id=?", status, id));
        ticketSubject.notifyObservers(new SupportTicketEvent(
                SupportTicketEvent.Type.STATUS_CHANGED, id, CurrentUser.id(), "Status changed to " + status));
        return ApiResponse.ok("Ticket status saved", "");
    }

    @PutMapping("/tickets/{id}")
    public ApiResponse<String> edit(@PathVariable long id, @RequestBody Map<String, Object> body) {
        var ticket = JdbcWrites.one(db, "SELECT user_id FROM support_tickets WHERE ticket_id=?", id);
        CurrentUser.owner(((Number) ticket.get("user_id")).longValue());

        String priority = JdbcWrites.required(body, "priority", 20);
        if (!List.of("low", "medium", "high").contains(priority)) {
            throw new BadRequestException("Invalid priority.");
        }

        int updated = db.update(
                "UPDATE support_tickets SET subject=?,message=?,category=?,priority=? " +
                        "WHERE ticket_id=? AND user_id=? AND created_at<=CURRENT_TIMESTAMP " +
                        "AND DATEADD(minute,30,created_at)>CURRENT_TIMESTAMP",
                JdbcWrites.required(body, "subject", 200),
                JdbcWrites.required(body, "message", 10000),
                JdbcWrites.required(body, "category", 80),
                priority,
                id,
                CurrentUser.id());

        if (updated == 0) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.FORBIDDEN,
                    "The 30-minute editing period has ended. You can still delete this ticket.");
        }

        ticketSubject.notifyObservers(new SupportTicketEvent(
                SupportTicketEvent.Type.UPDATED, id, CurrentUser.id(), "Support ticket edited"));
        return ApiResponse.ok("Ticket updated", "");
    }

    @DeleteMapping("/tickets/{id}")
    public ApiResponse<String> delete(@PathVariable long id) {
        access(id);
        db.update("DELETE FROM support_tickets WHERE ticket_id=?", id);
        ticketSubject.notifyObservers(new SupportTicketEvent(
                SupportTicketEvent.Type.DELETED, id, CurrentUser.id(), "Support ticket deleted"));
        return ApiResponse.ok("Ticket deleted", "");
    }

    @GetMapping("/tickets/{id}/replies")
    public ApiResponse<List<Map<String, Object>>> replies(@PathVariable long id) {
        access(id);
        return ApiResponse.ok(
                "Replies",
                db.queryForList(
                        "SELECT reply_id AS id,message,created_at AS createdAt FROM support_replies WHERE ticket_id=? ORDER BY reply_id",
                        id));
    }

    @PostMapping("/tickets/{id}/replies")
    public ApiResponse<String> reply(@PathVariable long id, @RequestBody Map<String, Object> body) {
        access(id);
        db.update(
                "INSERT INTO support_replies(ticket_id,user_id,message) VALUES(?,?,?)",
                id,
                CurrentUser.id(),
                JdbcWrites.required(body, "message", 10000));

        ticketSubject.notifyObservers(new SupportTicketEvent(
                SupportTicketEvent.Type.REPLIED, id, CurrentUser.id(), "Reply added"));
        return ApiResponse.ok("Reply saved", "");
    }
}
