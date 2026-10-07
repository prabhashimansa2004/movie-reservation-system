package com.moviereservation.modules.support.pattern.observer;

/** Immutable event sent by the Subject to support-ticket observers. */
public record SupportTicketEvent(Type type, long ticketId, long actorUserId, String detail) {
    public enum Type {
        CREATED,
        UPDATED,
        STATUS_CHANGED,
        REPLIED,
        DELETED
    }
}
