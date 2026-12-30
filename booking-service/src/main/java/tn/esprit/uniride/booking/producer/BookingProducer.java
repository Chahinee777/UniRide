package tn.esprit.uniride.booking.producer;

import tn.esprit.uniride.booking.dto.NotificationMessage;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;

@Service
public class BookingProducer {

    public static final String QUEUE = "bookingQueue";

    private final RabbitTemplate rabbitTemplate;

    public BookingProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void envoyerNotification(NotificationMessage message) {
        rabbitTemplate.convertAndSend(QUEUE, message);
        System.out.println("Notification envoyée à RabbitMQ : " + message);
    }
}
