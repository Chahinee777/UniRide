package tn.esprit.uniride.user.service;

import tn.esprit.uniride.user.entity.User;
import tn.esprit.uniride.user.repository.UserRepository;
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
class UserServiceTest {

    @Mock
    private UserRepository repository;

    @InjectMocks
    private UserService service;

    @Test
    void findById_returnsTheExistingOne() {
        User existing = new User();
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
    void create_emailAlreadyUsed_returns409() {
        User other = new User();
        other.setId(1L);
        when(repository.findByEmail("ali@esprit.tn")).thenReturn(Optional.of(other));
        User user = new User();
        user.setEmail("ali@esprit.tn");

        ResponseStatusException error =
                assertThrows(ResponseStatusException.class, () -> service.create(user));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void update_sameEmail_isAllowed() {
        User existing = new User();
        existing.setId(1L);
        existing.setEmail("ali@esprit.tn");
        when(repository.findById(1L)).thenReturn(Optional.of(existing));
        when(repository.findByEmail("ali@esprit.tn")).thenReturn(Optional.of(existing));

        service.update(1L, existing);

        verify(repository).save(existing);
    }
}
