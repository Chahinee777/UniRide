package tn.esprit.uniride.chatbot.dto;

public record ReviewDto(Long id, Long rideId, Long reviewerId, Long driverId, Integer rating, String comment) {
}
