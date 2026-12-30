package tn.esprit.uniride.ride.service;

import tn.esprit.uniride.ride.entity.Ride;
import tn.esprit.uniride.ride.entity.RideStatus;
import tn.esprit.uniride.ride.repository.RideRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Unit tests: the repository is a mock, so no database is needed. */
@ExtendWith(MockitoExtension.class)
class RideServiceTest {

    @Mock
    private RideRepository repository;

    @InjectMocks
    private RideService service;

    @Test
    void findById_returnsTheExistingOne() {
        Ride existing = new Ride();
        when(repository.findById(1L)).thenReturn(Optional.of(existing));

        assertSame(existing, service.findById(1L));
    }

    @Test
    void findById_unknownId_returns404() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        ResponseStatusException error =
                assertThrows(ResponseStatusException.class, () -> service.findById(99L));

        assertEquals(HttpStatus.NOT_FOUND, error.getStatusCode());
    }

    @Test
    void delete_unknownId_deletesNothing() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResponseStatusException.class, () -> service.delete(99L));

        verify(repository, never()).delete(any());
    }

    @Test
    void create_departureInThePast_returns400() {
        Ride ride = new Ride();
        ride.setDeparture("Tunis");
        ride.setDestination("Ghazela");
        ride.setDepartureTime(LocalDateTime.now().minusDays(1));

        ResponseStatusException error =
                assertThrows(ResponseStatusException.class, () -> service.create(ride));

        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void update_cancelledRide_returns409() {
        Ride cancelled = new Ride();
        cancelled.setStatus(RideStatus.CANCELLED);
        when(repository.findById(1L)).thenReturn(Optional.of(cancelled));

        ResponseStatusException error =
                assertThrows(ResponseStatusException.class, () -> service.update(1L, new Ride()));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(repository, never()).save(any());
    }
}
