package tn.esprit.uniride.notification.service;

import tn.esprit.uniride.notification.dto.NotificationMessage;
import tn.esprit.uniride.notification.entity.Notification;
import tn.esprit.uniride.notification.entity.NotificationType;
import tn.esprit.uniride.notification.repository.NotificationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository repository;

    public NotificationService(NotificationRepository repository) {
        this.repository = repository;
    }

    public List<Notification> findAll() {
        return repository.findAll();
    }

    public Notification findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found with id " + id));
    }

    public Notification create(Notification notification) {
        notification.setId(null);
        return repository.save(notification);
    }

    /** Saves a message received from RabbitMQ as a notification of the user. */
    public Notification createFromMessage(NotificationMessage message, NotificationType type) {
        Notification notification = new Notification();
        notification.setUserId(message.userId());
        notification.setTitle(message.title());
        notification.setMessage(message.message());
        notification.setType(type);
        return create(notification);
    }

    public Notification update(Long id, Notification notification) {
        Notification existing = findById(id);
        if (Boolean.TRUE.equals(existing.getSeen())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "The user has already seen notification " + id + ", it can no longer be changed");
        }
        existing.setUserId(notification.getUserId());
        existing.setTitle(notification.getTitle());
        existing.setMessage(notification.getMessage());
        existing.setType(notification.getType());
        existing.setSeen(notification.getSeen());
        return repository.save(existing);
    }

    public void delete(Long id) {
        Notification existing = findById(id);
        repository.delete(existing);
    }
}
