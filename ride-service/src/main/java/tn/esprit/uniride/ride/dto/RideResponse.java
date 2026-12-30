package tn.esprit.uniride.ride.dto;

import tn.esprit.uniride.ride.entity.Ride;
import tn.esprit.uniride.ride.entity.RideStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** What the API returns for a ride. */
public record RideResponse(
        Long id, Long driverId, String departure, String destination, LocalDateTime departureTime,
        Integer availableSeats, BigDecimal pricePerSeat, String vehicleModel, String vehiclePlate,
        RideStatus status
) {

    public static RideResponse from(Ride ride) {
        return new RideResponse(
                ride.getId(), ride.getDriverId(), ride.getDeparture(), ride.getDestination(),
                ride.getDepartureTime(), ride.getAvailableSeats(), ride.getPricePerSeat(), ride.getVehicleModel(),
                ride.getVehiclePlate(), ride.getStatus());
    }
}
