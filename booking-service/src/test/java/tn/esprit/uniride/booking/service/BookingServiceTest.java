package tn.esprit.uniride.booking.service;

import tn.esprit.uniride.booking.entity.Booking;
import tn.esprit.uniride.booking.client.RideClient;
import tn.esprit.uniride.booking.client.UserClient;
import tn.esprit.uniride.booking.dto.RideDto;
import tn.esprit.uniride.booking.dto.UserDto;
import tn.esprit.uniride.booking.entity.BookingStatus;
import tn.esprit.uniride.booking.producer.BookingProducer;
import tn.esprit.uniride.booking.repository.BookingRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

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
class BookingServiceTest {

    @Mock
    private BookingRepository repository;

    @Mock
    private BookingProducer producer;

    @Mock
    private RideClient rideClient;

    @Mock
    private UserClient userClient;

    @InjectMocks
    private BookingService service;

    @Test
    void findById_returnsTheExistingOne() {
        Booking existing = new Booking();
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
    void create_userBooksForSomeoneElse_returns403() {
        when(userClient.getUserById(2L)).thenReturn(new UserDto(2L, "ali@esprit.tn"));
        Booking booking = new Booking();
        booking.setRideId(5L);
        booking.setPassengerId(2L);
        booking.setSeats(1);

        ResponseStatusException error =
                assertThrows(ResponseStatusException.class, () -> service.create(booking, "sara@esprit.tn", false));

        assertEquals(HttpStatus.FORBIDDEN, error.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void create_driverBooksTheirOwnRide_returns409() {
        when(userClient.getUserById(2L)).thenReturn(new UserDto(2L, "ali@esprit.tn"));
        when(rideClient.getRideById(5L)).thenReturn(new RideDto(5L, 2L, "Tunis", "Ghazela", 2, "OPEN"));
        Booking booking = new Booking();
        booking.setRideId(5L);
        booking.setPassengerId(2L);
        booking.setSeats(1);

        ResponseStatusException error =
                assertThrows(ResponseStatusException.class, () -> service.create(booking, "ali@esprit.tn", false));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void create_notEnoughSeats_returns409() {
        when(userClient.getUserById(2L)).thenReturn(new UserDto(2L, "ali@esprit.tn"));
        when(rideClient.getRideById(5L)).thenReturn(new RideDto(5L, 1L, "Tunis", "Ghazela", 2, "OPEN"));
        Booking booking = new Booking();
        booking.setRideId(5L);
        booking.setPassengerId(2L);
        booking.setSeats(3);

        ResponseStatusException error =
                assertThrows(ResponseStatusException.class, () -> service.create(booking, "ali@esprit.tn", false));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void create_userBooksForThemselves_isPending() {
        when(userClient.getUserById(2L)).thenReturn(new UserDto(2L, "ali@esprit.tn"));
        when(rideClient.getRideById(5L)).thenReturn(new RideDto(5L, 1L, "Tunis", "Ghazela", 2, "OPEN"));
        Booking booking = new Booking();
        booking.setRideId(5L);
        booking.setPassengerId(2L);
        booking.setSeats(2);
        booking.setStatus(BookingStatus.CONFIRMED); // ignored: only an admin confirms
        when(repository.save(booking)).thenReturn(booking);

        assertEquals(BookingStatus.PENDING, service.create(booking, "ALI@esprit.tn", false).getStatus());
    }
}
