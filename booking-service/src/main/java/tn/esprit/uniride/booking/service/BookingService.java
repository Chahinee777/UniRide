package tn.esprit.uniride.booking.service;

import tn.esprit.uniride.booking.entity.Booking;
import tn.esprit.uniride.booking.repository.BookingRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class BookingService {

    private final BookingRepository repository;

    public BookingService(BookingRepository repository) {
        this.repository = repository;
    }

    public List<Booking> findAll() {
        return repository.findAll();
    }

    public Booking findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found with id " + id));
    }

    public Booking create(Booking booking) {
        booking.setId(null);
        return repository.save(booking);
    }

    public Booking update(Long id, Booking booking) {
        Booking existing = findById(id);
        existing.setRideId(booking.getRideId());
        existing.setPassengerId(booking.getPassengerId());
        existing.setSeats(booking.getSeats());
        existing.setStatus(booking.getStatus());
        return repository.save(existing);
    }

    public void delete(Long id) {
        Booking existing = findById(id);
        repository.delete(existing);
    }
}
