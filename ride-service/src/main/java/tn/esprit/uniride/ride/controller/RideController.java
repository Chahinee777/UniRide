package tn.esprit.uniride.ride.controller;

import tn.esprit.uniride.ride.entity.Ride;
import tn.esprit.uniride.ride.service.RideService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rides")
public class RideController {

    private final RideService service;

    public RideController(RideService service) {
        this.service = service;
    }

    @GetMapping
    public List<Ride> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public Ride getById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Ride create(@Valid @RequestBody Ride ride) {
        return service.create(ride);
    }

    @PutMapping("/{id}")
    public Ride update(@PathVariable Long id, @Valid @RequestBody Ride ride) {
        return service.update(id, ride);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
