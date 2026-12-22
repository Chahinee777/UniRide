package tn.esprit.uniride.complaint.service;

import tn.esprit.uniride.complaint.entity.Complaint;
import tn.esprit.uniride.complaint.repository.ComplaintRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ComplaintService {

    private final ComplaintRepository repository;

    public ComplaintService(ComplaintRepository repository) {
        this.repository = repository;
    }

    public List<Complaint> findAll() {
        return repository.findAll();
    }

    public Complaint findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Complaint not found with id " + id));
    }

    public Complaint create(Complaint complaint) {
        complaint.setId(null);
        return repository.save(complaint);
    }

    public Complaint update(Long id, Complaint complaint) {
        Complaint existing = findById(id);
        existing.setUserId(complaint.getUserId());
        existing.setRideId(complaint.getRideId());
        existing.setSubject(complaint.getSubject());
        existing.setDescription(complaint.getDescription());
        existing.setStatus(complaint.getStatus());
        existing.setResponse(complaint.getResponse());
        return repository.save(existing);
    }

    public void delete(Long id) {
        Complaint existing = findById(id);
        repository.delete(existing);
    }
}
