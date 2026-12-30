package tn.esprit.uniride.booking.dto;

import tn.esprit.uniride.booking.entity.Booking;
import tn.esprit.uniride.booking.entity.BookingStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** What the client sends to create or update a booking. */
public record BookingRequest(
        @NotNull @Schema(example = "1") Long rideId,
        @NotNull @Schema(example = "2") Long passengerId,
        @NotNull @Min(1) @Schema(example = "1") Integer seats,
        @Schema(example = "PENDING", description = "PENDING if omitted") BookingStatus status
) {

    public Booking toEntity() {
        Booking booking = new Booking();
        booking.setRideId(rideId);
        booking.setPassengerId(passengerId);
        booking.setSeats(seats);
        if (status != null) {
            booking.setStatus(status);
        }
        return booking;
    }
}
