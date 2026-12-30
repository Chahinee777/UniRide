package tn.esprit.uniride.booking.dto;

import tn.esprit.uniride.booking.entity.Booking;
import tn.esprit.uniride.booking.entity.BookingStatus;

import java.time.LocalDateTime;

/** What the API returns for a booking. */
public record BookingResponse(
        Long id, Long rideId, Long passengerId, Integer seats, BookingStatus status, LocalDateTime createdAt
) {

    public static BookingResponse from(Booking booking) {
        return new BookingResponse(
                booking.getId(), booking.getRideId(), booking.getPassengerId(), booking.getSeats(),
                booking.getStatus(), booking.getCreatedAt());
    }
}
