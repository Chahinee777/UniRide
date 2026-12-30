package tn.esprit.uniride.booking.dto;

/** The fields of a user that booking-service needs (the other JSON fields are ignored). */
public record UserDto(Long id, String email) {
}
