package tn.esprit.uniride.complaint.controller;

import tn.esprit.uniride.complaint.entity.Complaint;
import tn.esprit.uniride.complaint.service.ComplaintService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

    private final ComplaintService service;

    public ComplaintController(ComplaintService service) {
        this.service = service;
    }

    @GetMapping
    public List<Complaint> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public Complaint getById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Complaint create(@Valid @RequestBody Complaint complaint) {
        return service.create(complaint);
    }

    @PutMapping("/{id}")
    public Complaint update(@PathVariable Long id, @Valid @RequestBody Complaint complaint) {
        return service.update(id, complaint);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
