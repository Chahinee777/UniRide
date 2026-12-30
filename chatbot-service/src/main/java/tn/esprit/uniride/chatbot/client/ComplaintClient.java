package tn.esprit.uniride.chatbot.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import tn.esprit.uniride.chatbot.dto.ComplaintDto;

import java.util.List;

@FeignClient(name = "complaint-service")
public interface ComplaintClient {

    @GetMapping("/api/complaints")
    List<ComplaintDto> findAll();
}
