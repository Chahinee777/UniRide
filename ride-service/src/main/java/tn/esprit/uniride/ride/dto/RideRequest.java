package tn.esprit.uniride.ride.dto;

import tn.esprit.uniride.ride.entity.Ride;
import tn.esprit.uniride.ride.entity.RideStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** What the client sends to create or update a ride. */
public record RideRequest(
        @NotNull @Schema(example = "1") Long driverId,
        @NotBlank @Size(max = 255) @Schema(example = "Tunis") String departure,
        @NotBlank @Size(max = 255) @Schema(example = "ESPRIT Ghazela") String destination,
        @NotNull @Schema(example = "2027-12-01T08:30:00") LocalDateTime departureTime,
        @NotNull @Min(0) @Schema(example = "3") Integer availableSeats,
        @NotNull @DecimalMin("0.0") @Schema(example = "5.0") BigDecimal pricePerSeat,
        @Size(max = 255) @Schema(example = "Golf") String vehicleModel,
        @Size(max = 255) @Schema(example = "123 TUN 4567") String vehiclePlate,
        @Schema(example = "OPEN", description = "OPEN if omitted") RideStatus status
) {

    public Ride toEntity() {
        Ride ride = new Ride();
        ride.setDriverId(driverId);
        ride.setDeparture(departure);
        ride.setDestination(destination);
        ride.setDepartureTime(departureTime);
        ride.setAvailableSeats(availableSeats);
        ride.setPricePerSeat(pricePerSeat);
        ride.setVehicleModel(vehicleModel);
        ride.setVehiclePlate(vehiclePlate);
        if (status != null) {
            ride.setStatus(status);
        }
        return ride;
    }
}
