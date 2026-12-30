package tn.esprit.uniride.chatbot.dto;

public record BookingDto(Long id, Long rideId, Long passengerId, Integer seats, String status, String createdAt) {
}
