package tn.esprit.uniride.booking.service;

import tn.esprit.uniride.booking.client.RideClient;
import tn.esprit.uniride.booking.client.UserClient;
import tn.esprit.uniride.booking.dto.NotificationMessage;
import tn.esprit.uniride.booking.dto.RideDto;
import tn.esprit.uniride.booking.dto.UserDto;
import tn.esprit.uniride.booking.entity.Booking;
import tn.esprit.uniride.booking.entity.BookingStatus;
import tn.esprit.uniride.booking.producer.BookingProducer;
import tn.esprit.uniride.booking.repository.BookingRepository;
import feign.FeignException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class BookingService {

    private final BookingRepository repository;
    private final BookingProducer bookingProducer;
    private final RideClient rideClient;
    private final UserClient userClient;

    public BookingService(BookingRepository repository, BookingProducer bookingProducer,
                          RideClient rideClient, UserClient userClient) {
        this.repository = repository;
        this.bookingProducer = bookingProducer;
        this.rideClient = rideClient;
        this.userClient = userClient;
    }

    public List<Booking> findAll() {
        return repository.findAll();
    }

    public Booking findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found with id " + id));
    }

    /** email and admin describe the signed-in user: a normal user only books for themselves. */
    public Booking create(Booking booking, String email, boolean admin) {
        booking.setId(null);
        UserDto passenger = getPassenger(booking.getPassengerId());
        if (!admin) {
            if (!passenger.email().equalsIgnoreCase(email)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only book for yourself");
            }
            booking.setStatus(BookingStatus.PENDING); // only an admin confirms a booking
        }
        RideDto ride = getRide(booking.getRideId());
        checkRide(ride, booking, 0);
        Booking saved = repository.save(booking);
        bookingProducer.envoyerNotification(new NotificationMessage(ride.driverId(), "Nouvelle réservation",
                saved.getSeats() + " place(s) sur votre trajet " + ride.departure() + " -> " + ride.destination()
                        + " par le passager " + saved.getPassengerId()));
        return saved;
    }

    public Booking update(Long id, Booking booking) {
        Booking existing = findById(id);
        if (needsSeatCheck(existing, booking)) {
            boolean sameRide = existing.getRideId().equals(booking.getRideId());
            boolean wasActive = existing.getStatus() != BookingStatus.CANCELLED;
            // the seats this booking already holds on the ride are not counted twice
            checkRide(getRide(booking.getRideId()), booking, sameRide && wasActive ? existing.getSeats() : 0);
        }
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

    /** OpenFeign call to ride-service, with its errors translated for our caller. */
    private RideDto getRide(Long rideId) {
        try {
            return rideClient.getRideById(rideId);
        } catch (FeignException.NotFound e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Ride not found with id " + rideId);
        } catch (FeignException e) {
            // ride-service stopped, not in Eureka, too slow or in error
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "ride-service is unavailable, please try again later");
        }
    }

    /** OpenFeign call to user-service: the passenger must exist. */
    private UserDto getPassenger(Long passengerId) {
        try {
            return userClient.getUserById(passengerId);
        } catch (FeignException.NotFound e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Passenger not found with id " + passengerId);
        } catch (FeignException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "user-service is unavailable, please try again later");
        }
    }

    /** The passenger is not the driver, the ride must be open and have enough seats left (cancelled bookings do not count). */
    private void checkRide(RideDto ride, Booking booking, int seatsAlreadyHeld) {
        if (booking.getPassengerId().equals(ride.driverId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "The driver cannot book a seat on their own ride");
        }
        if (!"OPEN".equals(ride.status())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ride " + ride.id() + " is not open for booking");
        }
        int booked = repository.findByRideIdAndStatusNot(ride.id(), BookingStatus.CANCELLED)
                .stream().mapToInt(Booking::getSeats).sum();
        int seatsLeft = ride.availableSeats() - booked + seatsAlreadyHeld;
        if (booking.getSeats() > seatsLeft) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Not enough seats: " + Math.max(seatsLeft, 0) + " left on ride " + ride.id());
        }
    }

    /** Confirming or cancelling takes no new seat, so it works even when ride-service is down. */
    private boolean needsSeatCheck(Booking existing, Booking changed) {
        if (changed.getStatus() == BookingStatus.CANCELLED) {
            return false;
        }
        return existing.getStatus() == BookingStatus.CANCELLED
                || !existing.getRideId().equals(changed.getRideId())
                || changed.getSeats() > existing.getSeats();
    }
}
