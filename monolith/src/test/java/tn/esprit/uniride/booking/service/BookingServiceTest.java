package tn.esprit.uniride.booking.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import tn.esprit.uniride.booking.entity.Booking;
import tn.esprit.uniride.booking.entity.BookingStatus;
import tn.esprit.uniride.booking.event.BookingCreatedEvent;
import tn.esprit.uniride.booking.repository.BookingRepository;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock BookingRepository repository;
    @Mock ApplicationEventPublisher events;
    @InjectMocks BookingService service;

    private static Booking sample() {
        Booking booking = new Booking();
        booking.setRideId(3L);
        booking.setPassengerId(4L);
        booking.setSeats(2);
        booking.setStatus(BookingStatus.CONFIRMED);
        return booking;
    }

    @Test
    void createIgnoresTheIdSentByTheClientAndPublishesTheEvent() {
        Booking sent = sample();
        sent.setId(99L);
        given(repository.save(any(Booking.class))).willAnswer(call -> {
            Booking saved = call.getArgument(0);
            assertThat(saved.getId()).isNull();   // the database chooses the id
            saved.setId(10L);
            return saved;
        });

        assertThat(service.create(sent).getId()).isEqualTo(10L);
        verify(events).publishEvent(new BookingCreatedEvent(10L, 3L, 4L, 2));
    }

    @Test
    void updateCopiesEveryFieldAndKeepsTheId() {
        Booking existing = new Booking();
        existing.setId(1L);
        given(repository.findById(1L)).willReturn(Optional.of(existing));
        given(repository.save(existing)).willReturn(existing);

        Booking updated = service.update(1L, sample());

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
