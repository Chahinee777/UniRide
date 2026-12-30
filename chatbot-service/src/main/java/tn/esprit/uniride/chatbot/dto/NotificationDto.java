package tn.esprit.uniride.chatbot.dto;

public record NotificationDto(Long id, Long userId, String title, String message, String type, String createdAt) {
}
