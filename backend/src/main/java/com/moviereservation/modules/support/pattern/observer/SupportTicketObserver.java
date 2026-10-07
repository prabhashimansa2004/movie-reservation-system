package com.moviereservation.modules.support.pattern.observer;

/** Observer contract for support-ticket state changes. */
public interface SupportTicketObserver {
    void update(SupportTicketEvent event);
}
