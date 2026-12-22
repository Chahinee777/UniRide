package tn.esprit.uniride.notification.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import tn.esprit.uniride.notification.entity.Notification;
import tn.esprit.uniride.notification.entity.NotificationType;
import tn.esprit.uniride.notification.repository.NotificationRepository;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    @Mock NotificationRepository repository;
    @InjectMocks NotificationService service;

    private static Notification sample() {
        Notification notification = new Notification();
        notification.setUserId(4L);
        notification.setTitle("Trajet");
        notification.setMessage("Nouveau trajet");
        notification.setType(NotificationType.RIDE);
        notification.setSeen(true);
        return notification;
    }

    @Test
    void createIgnoresTheIdSentByTheClient() {
        Notification sent = sample();
        sent.setId(99L);
        given(repository.save(any(Notification.class))).willAnswer(call -> {
            Notification saved = call.getArgument(0);
            assertThat(saved.getId()).isNull();   // the database chooses the id
            saved.setId(10L);
            return saved;
        });

        assertThat(service.create(sent).getId()).isEqualTo(10L);
    }

    @Test
    void updateCopiesEveryFieldAndKeepsTheId() {
        Notification existing = new Notification();
        existing.setId(1L);
        given(repository.findById(1L)).willReturn(Optional.of(existing));
        given(repository.save(existing)).willReturn(existing);

        Notification updated = service.update(1L, sample());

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
