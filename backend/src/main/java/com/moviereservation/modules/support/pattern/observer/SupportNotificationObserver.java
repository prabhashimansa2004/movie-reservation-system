package com.moviereservation.modules.support.pattern.observer;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * Concrete Observer: represents the notification reaction to support changes.
 * It is intentionally side-effect-light (logging only) to avoid changing the current DB schema.
 */
@Component
public class SupportNotificationObserver implements SupportTicketObserver {

    private static final Logger log = LoggerFactory.getLogger(SupportNotificationObserver.class);

    @Override
    public void update(SupportTicketEvent event) {
        log.info("Support notification event queued logically: type={}, ticketId={}", event.type(), event.ticketId());
    }
}
