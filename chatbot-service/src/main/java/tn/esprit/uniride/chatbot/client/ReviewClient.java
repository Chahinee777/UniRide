package tn.esprit.uniride.chatbot.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import tn.esprit.uniride.chatbot.dto.ReviewDto;

import java.util.List;

@FeignClient(name = "review-service")
public interface ReviewClient {

    @GetMapping("/api/reviews")
    List<ReviewDto> findAll();
}
