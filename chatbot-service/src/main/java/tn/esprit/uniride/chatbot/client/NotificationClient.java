package tn.esprit.uniride.chatbot.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import tn.esprit.uniride.chatbot.dto.NotificationDto;

import java.util.List;

@FeignClient(name = "notification-service")
public interface NotificationClient {

    @GetMapping("/api/notifications")
    List<NotificationDto> findAll();
}
