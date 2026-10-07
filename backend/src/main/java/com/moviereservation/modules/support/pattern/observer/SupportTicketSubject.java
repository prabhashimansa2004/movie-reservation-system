package com.moviereservation.modules.support.pattern.observer;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

/** Subject in the Observer Pattern. */
@Component
public class SupportTicketSubject {

    private static final Logger log = LoggerFactory.getLogger(SupportTicketSubject.class);
    private final CopyOnWriteArrayList<SupportTicketObserver> observers;

    public SupportTicketSubject(List<SupportTicketObserver> observers) {
        this.observers = new CopyOnWriteArrayList<>(observers);
    }

    public void addObserver(SupportTicketObserver observer) {
        observers.addIfAbsent(observer);
    }

    public void removeObserver(SupportTicketObserver observer) {
        observers.remove(observer);
    }

    public void notifyObservers(SupportTicketEvent event) {
        for (SupportTicketObserver observer : observers) {
            try {
                observer.update(event);
            } catch (RuntimeException ex) {
                // Observer failures must not break the already-successful support operation.
                log.warn("Support observer {} failed for ticket {}", observer.getClass().getSimpleName(), event.ticketId(), ex);
            }
        }
    }
}
