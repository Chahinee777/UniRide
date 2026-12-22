package tn.esprit.uniride.ride.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import tn.esprit.uniride.ride.entity.Ride;
import tn.esprit.uniride.ride.entity.RideStatus;
import tn.esprit.uniride.ride.event.RideCreatedEvent;
import tn.esprit.uniride.ride.repository.RideRepository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class RideServiceTest {

    @Mock RideRepository repository;
    @Mock ApplicationEventPublisher events;
    @InjectMocks RideService service;

    private static Ride sample() {
        Ride ride = new Ride();
        ride.setDriverId(7L);
        ride.setDeparture("Sousse");
        ride.setDestination("Ariana");
        ride.setDepartureTime(LocalDateTime.of(2027, 1, 10, 8, 30));
        ride.setAvailableSeats(2);
        ride.setPricePerSeat(new BigDecimal("12.50"));
        ride.setVehicleModel("Clio");
        ride.setVehiclePlate("200 TUN 1234");
        ride.setStatus(RideStatus.FULL);
        return ride;
    }

    @Test
    void createIgnoresTheIdSentByTheClientAndPublishesTheEvent() {
        Ride sent = sample();
        sent.setId(99L);
        given(repository.save(any(Ride.class))).willAnswer(call -> {
            Ride saved = call.getArgument(0);
            assertThat(saved.getId()).isNull();   // the database chooses the id
            saved.setId(10L);
            return saved;
        });

        assertThat(service.create(sent).getId()).isEqualTo(10L);
        verify(events).publishEvent(new RideCreatedEvent(10L, "Sousse", "Ariana"));
    }

    @Test
    void updateCopiesEveryFieldAndKeepsTheId() {
        Ride existing = new Ride();
        existing.setId(1L);
        given(repository.findById(1L)).willReturn(Optional.of(existing));
        given(repository.save(existing)).willReturn(existing);

        Ride updated = service.update(1L, sample());

        assertThat(updated.getId()).isEqualTo(1L);
        assertThat(updated).usingRecursiveComparison().ignoringFields("id").isEqualTo(sample());
    }

    @Test
    void aMissingIdGives404AndChangesNothing() {
        given(repository.findById(404L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> service.update(404L, sample())).isInstanceOfSatisfying(ResponseStatusException.class,
                e -> assertThat(e.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND));
        assertThatThrownBy(() -> service.delete(404L)).isInstanceOf(ResponseStatusException.class);
        verify(repository, never()).save(any());
        verify(repository, never()).delete(any());
    }
}
