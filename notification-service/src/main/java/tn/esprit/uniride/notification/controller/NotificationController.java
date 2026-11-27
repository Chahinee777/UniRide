package tn.esprit.uniride.notification.controller;

import tn.esprit.uniride.notification.entity.Notification;
import tn.esprit.uniride.notification.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@Tag(name = "MS5 - Notification", description = "CRUD notifications")
public class NotificationController {

    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @Operation(summary = "List all")
    @GetMapping
    public List<Notification> getAll() {
        return service.findAll();
    }

    @Operation(summary = "Get one by id (404 if missing)")
    @GetMapping("/{id}")
    public Notification getById(@PathVariable Long id) {
        return service.findById(id);
    }

    @Operation(summary = "Create")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Notification create(@Valid @RequestBody Notification notification) {
        return service.create(notification);
    }

    @Operation(summary = "Update")
    @PutMapping("/{id}")
    public Notification update(@PathVariable Long id, @Valid @RequestBody Notification notification) {
        return service.update(id, notification);
    }

    @Operation(summary = "Delete")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
