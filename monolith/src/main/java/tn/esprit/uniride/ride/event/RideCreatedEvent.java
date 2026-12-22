package tn.esprit.uniride.ride.event;

/** Published when a ride is created (replaces the RabbitMQ message on "rideQueue"). */
public record RideCreatedEvent(Long rideId, String departure, String destination) {
}
