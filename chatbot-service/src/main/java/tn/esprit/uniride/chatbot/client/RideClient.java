package tn.esprit.uniride.chatbot.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import tn.esprit.uniride.chatbot.dto.RideDto;

import java.util.List;

@FeignClient(name = "ride-service")
public interface RideClient {

    @GetMapping("/api/rides")
    List<RideDto> findAll();
}
