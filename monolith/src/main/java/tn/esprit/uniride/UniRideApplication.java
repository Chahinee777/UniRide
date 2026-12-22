package tn.esprit.uniride;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class UniRideApplication {

    public static void main(String[] args) {
        SpringApplication.run(UniRideApplication.class, args);
    }
}
