package com.moviereservation.modules.support.pattern.observer;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/** Concrete Observer: writes support-ticket events to the application audit log. */
@Component
public class SupportAuditObserver implements SupportTicketObserver {

    private static final Logger log = LoggerFactory.getLogger(SupportAuditObserver.class);

    @Override
    public void update(SupportTicketEvent event) {
        log.info("Support audit event: type={}, ticketId={}, actorUserId={}, detail={}",
                event.type(), event.ticketId(), event.actorUserId(), event.detail());
    }
}
