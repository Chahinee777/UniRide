package tn.esprit.uniride.notification.dto;

/** Content of a RabbitMQ message (sent as JSON): who to notify, and what to say. */
public record NotificationMessage(Long userId, String title, String message) {
}
