package tn.esprit.uniride.chatbot.dto;

public record ComplaintDto(Long id, Long userId, Long rideId, String subject, String description, String status, String response) {
}
