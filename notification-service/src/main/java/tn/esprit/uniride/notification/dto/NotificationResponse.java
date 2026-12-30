package tn.esprit.uniride.notification.dto;

import tn.esprit.uniride.notification.entity.Notification;
import tn.esprit.uniride.notification.entity.NotificationType;

import java.time.LocalDateTime;

/** What the API returns for a notification. */
public record NotificationResponse(
        Long id, Long userId, String title, String message, NotificationType type, Boolean seen,
        LocalDateTime createdAt
) {

    public static NotificationResponse from(Notification notification) {
        return new NotificationResponse(
                notification.getId(), notification.getUserId(), notification.getTitle(),
                notification.getMessage(), notification.getType(), notification.getSeen(),
                notification.getCreatedAt());
    }
}
