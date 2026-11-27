package tn.esprit.uniride.ride.controller;

import tn.esprit.uniride.ride.entity.Ride;
import tn.esprit.uniride.ride.service.RideService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rides")
@Tag(name = "MS2 - Ride", description = "CRUD rides")
public class RideController {

    private final RideService service;

    public RideController(RideService service) {
        this.service = service;
    }

    @Operation(summary = "List all")
    @GetMapping
    public List<Ride> getAll() {
        return service.findAll();
    }

    @Operation(summary = "Get one by id (404 if missing)")
    @GetMapping("/{id}")
    public Ride getById(@PathVariable Long id) {
        return service.findById(id);
    }

    @Operation(summary = "Create")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Ride create(@Valid @RequestBody Ride ride) {
        return service.create(ride);
    }

    @Operation(summary = "Update")
    @PutMapping("/{id}")
    public Ride update(@PathVariable Long id, @Valid @RequestBody Ride ride) {
        return service.update(id, ride);
    }

    @Operation(summary = "Delete")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
