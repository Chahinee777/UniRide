package tn.esprit.uniride.complaint.controller;

import tn.esprit.uniride.complaint.entity.Complaint;
import tn.esprit.uniride.complaint.service.ComplaintService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/complaints")
@Tag(name = "MS7 - Complaint", description = "CRUD complaints")
public class ComplaintController {

    private final ComplaintService service;

    public ComplaintController(ComplaintService service) {
        this.service = service;
    }

    @Operation(summary = "List all")
    @GetMapping
    public List<Complaint> getAll() {
        return service.findAll();
    }

    @Operation(summary = "Get one by id (404 if missing)")
    @GetMapping("/{id}")
    public Complaint getById(@PathVariable Long id) {
        return service.findById(id);
    }

    @Operation(summary = "Create")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Complaint create(@Valid @RequestBody Complaint complaint) {
        return service.create(complaint);
    }

    @Operation(summary = "Update")
    @PutMapping("/{id}")
    public Complaint update(@PathVariable Long id, @Valid @RequestBody Complaint complaint) {
        return service.update(id, complaint);
    }

    @Operation(summary = "Delete")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
