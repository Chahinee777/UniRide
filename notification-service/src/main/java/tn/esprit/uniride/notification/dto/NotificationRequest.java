package tn.esprit.uniride.notification.dto;

import tn.esprit.uniride.notification.entity.Notification;
import tn.esprit.uniride.notification.entity.NotificationType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** What the client sends to create or update a notification. */
public record NotificationRequest(
        @NotNull @Schema(example = "1") Long userId,
        @NotBlank @Size(max = 255) @Schema(example = "Welcome") String title,
        @NotBlank @Size(max = 1000) @Schema(example = "Welcome to UniRide") String message,
        @Schema(example = "INFO", description = "INFO if omitted") NotificationType type,
        @Schema(example = "false", description = "false if omitted") Boolean seen
) {

    public Notification toEntity() {
        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setTitle(title);
        notification.setMessage(message);
        if (type != null) {
            notification.setType(type);
        }
        if (seen != null) {
            notification.setSeen(seen);
        }
        return notification;
    }
}
