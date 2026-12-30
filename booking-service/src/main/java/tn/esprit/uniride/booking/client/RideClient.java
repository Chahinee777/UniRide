package tn.esprit.uniride.booking.client;

import tn.esprit.uniride.booking.dto.RideDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

/**
 * Synchronous call to ride-service. "ride-service" is the name registered in Eureka:
 * no URL here, the address is found (and load balanced) at each call.
 */
@FeignClient(name = "ride-service")
public interface RideClient {

    @GetMapping("/api/rides/{id}")
    RideDto getRideById(@PathVariable("id") Long id);
}
