package tn.esprit.uniride.chatbot.dto;

import java.math.BigDecimal;

public record RideDto(Long id, Long driverId, String departure, String destination, String departureTime,
                      Integer availableSeats, BigDecimal pricePerSeat, String vehicleModel, String status) {

    public RideDto withAvailableSeats(int seats) {
        return new RideDto(id, driverId, departure, destination, departureTime, seats, pricePerSeat, vehicleModel, status);
    }
}
