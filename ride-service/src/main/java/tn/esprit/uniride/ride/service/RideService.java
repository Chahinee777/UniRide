package tn.esprit.uniride.ride.service;

import tn.esprit.uniride.ride.dto.NotificationMessage;
import tn.esprit.uniride.ride.entity.Ride;
import tn.esprit.uniride.ride.producer.RideProducer;
import tn.esprit.uniride.ride.repository.RideRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class RideService {

    private final RideRepository repository;
    private final RideProducer rideProducer;

    public RideService(RideRepository repository, RideProducer rideProducer) {
        this.repository = repository;
        this.rideProducer = rideProducer;
    }

    public List<Ride> findAll() {
        return repository.findAll();
    }

    public Ride findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ride not found with id " + id));
    }

    public Ride create(Ride ride) {
        ride.setId(null);
        Ride saved = repository.save(ride);
        rideProducer.envoyerNotification(new NotificationMessage(saved.getDriverId(), "Trajet publié",
                "Votre trajet est disponible : " + saved.getDeparture() + " -> " + saved.getDestination()));
        return saved;
    }

    public Ride update(Long id, Ride ride) {
        Ride existing = findById(id);
        existing.setDriverId(ride.getDriverId());
        existing.setDeparture(ride.getDeparture());
        existing.setDestination(ride.getDestination());
        existing.setDepartureTime(ride.getDepartureTime());
        existing.setAvailableSeats(ride.getAvailableSeats());
        existing.setPricePerSeat(ride.getPricePerSeat());
        existing.setVehicleModel(ride.getVehicleModel());
        existing.setVehiclePlate(ride.getVehiclePlate());
        existing.setStatus(ride.getStatus());
        return repository.save(existing);
    }

    public void delete(Long id) {
        Ride existing = findById(id);
        repository.delete(existing);
    }
}
