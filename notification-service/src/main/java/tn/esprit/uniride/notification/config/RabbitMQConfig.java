package tn.esprit.uniride.notification.config;

import org.springframework.amqp.core.Queue;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String RIDE_QUEUE = "rideQueue";
    public static final String BOOKING_QUEUE = "bookingQueue";

    @Bean
    public Queue rideQueue() {
        return new Queue(RIDE_QUEUE, true);
    }

    @Bean
    public Queue bookingQueue() {
        return new Queue(BOOKING_QUEUE, true);
    }
}
