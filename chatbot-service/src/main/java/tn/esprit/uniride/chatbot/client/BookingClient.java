package tn.esprit.uniride.chatbot.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import tn.esprit.uniride.chatbot.dto.BookingDto;

import java.util.List;

@FeignClient(name = "booking-service")
public interface BookingClient {

    @GetMapping("/api/bookings")
    List<BookingDto> findAll();
}
