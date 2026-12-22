package tn.esprit.uniride.notification.listener;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import tn.esprit.uniride.booking.event.BookingCreatedEvent;
import tn.esprit.uniride.ride.event.RideCreatedEvent;

/**
 * Replaces RideConsumer and BookingConsumer: same messages, but the events stay inside the application.
 * They run in another thread, so creating a ride or a booking does not wait for them.
 */
@Component
public class NotificationListener {

    private static final Logger log = LoggerFactory.getLogger(NotificationListener.class);

    @Async
    @EventListener
    public void onRideCreated(RideCreatedEvent event) {
        log.info("NOUVELLE NOTIFICATION : Nouveau trajet disponible : {} -> {}",
                event.departure(), event.destination());
    }

    @Async
    @EventListener
    public void onBookingCreated(BookingCreatedEvent event) {
        log.info("NOUVELLE NOTIFICATION : Nouvelle réservation : {} place(s) sur le trajet {} par le passager {}",
                event.seats(), event.rideId(), event.passengerId());
    }
}
