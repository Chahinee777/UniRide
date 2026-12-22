package tn.esprit.uniride.user.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import tn.esprit.uniride.user.entity.User;
import tn.esprit.uniride.user.entity.Role;
import tn.esprit.uniride.user.repository.UserRepository;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock UserRepository repository;
    @InjectMocks UserService service;

    private static User sample() {
        User user = new User();
        user.setFirstName("Amine");
        user.setLastName("Ben Ali");
        user.setEmail("amine@esprit.tn");
        user.setPhone("20123456");
        user.setUniversity("ESPRIT");
        user.setRole(Role.DRIVER);
        return user;
    }

    @Test
    void createIgnoresTheIdSentByTheClient() {
        User sent = sample();
        sent.setId(99L);
        given(repository.save(any(User.class))).willAnswer(call -> {
            User saved = call.getArgument(0);
            assertThat(saved.getId()).isNull();   // the database chooses the id
            saved.setId(10L);
            return saved;
        });

        assertThat(service.create(sent).getId()).isEqualTo(10L);
    }

    @Test
    void updateCopiesEveryFieldAndKeepsTheId() {
        User existing = new User();
        existing.setId(1L);
        given(repository.findById(1L)).willReturn(Optional.of(existing));
        given(repository.save(existing)).willReturn(existing);

        User updated = service.update(1L, sample());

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
