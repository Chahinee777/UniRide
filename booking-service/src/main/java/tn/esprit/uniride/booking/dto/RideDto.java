package tn.esprit.uniride.booking.dto;

/** The fields of a ride that booking-service needs (the other JSON fields are ignored). */
public record RideDto(Long id, Long driverId, String departure, String destination,
                      Integer availableSeats, String status) {
}
