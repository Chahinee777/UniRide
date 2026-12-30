package tn.esprit.uniride.notification.consumer;

import tn.esprit.uniride.notification.config.RabbitMQConfig;
import tn.esprit.uniride.notification.dto.NotificationMessage;
import tn.esprit.uniride.notification.entity.NotificationType;
import tn.esprit.uniride.notification.service.NotificationService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;

@Service
public class BookingConsumer {

    private final NotificationService service;

    public BookingConsumer(NotificationService service) {
        this.service = service;
    }

    @RabbitListener(queues = RabbitMQConfig.BOOKING_QUEUE)
    public void recevoirNotification(NotificationMessage message) {
        System.out.println("===========================");
        System.out.println("    NOUVELLE NOTIFICATION   ");
        System.out.println("===========================");
        System.out.println(message);
        System.out.println("===========================");
        service.createFromMessage(message, NotificationType.BOOKING);
    }
}
