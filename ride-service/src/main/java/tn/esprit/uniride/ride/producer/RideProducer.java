package tn.esprit.uniride.ride.producer;

import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;

@Service
public class RideProducer {

    public static final String QUEUE = "rideQueue";

    private final RabbitTemplate rabbitTemplate;

    public RideProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void envoyerNotification(String message) {
        rabbitTemplate.convertAndSend(QUEUE, message);
        System.out.println("Notification envoyée à RabbitMQ : " + message);
    }
}
