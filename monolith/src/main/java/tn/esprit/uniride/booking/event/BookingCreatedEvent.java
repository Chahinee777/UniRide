package tn.esprit.uniride.booking.event;

/** Published when a booking is created (replaces the RabbitMQ message on "bookingQueue"). */
public record BookingCreatedEvent(Long bookingId, Long rideId, Long passengerId, Integer seats) {
}
