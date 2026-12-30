package tn.esprit.uniride.complaint.service;

import tn.esprit.uniride.complaint.entity.Complaint;
import tn.esprit.uniride.complaint.entity.ComplaintStatus;
import tn.esprit.uniride.complaint.repository.ComplaintRepository;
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
class ComplaintServiceTest {

    @Mock
    private ComplaintRepository repository;

    @InjectMocks
    private ComplaintService service;

    @Test
    void findById_returnsTheExistingOne() {
        Complaint existing = new Complaint();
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
    void create_resolvedWithoutResponse_returns400() {
        Complaint complaint = new Complaint();
        complaint.setStatus(ComplaintStatus.RESOLVED);

        ResponseStatusException error =
                assertThrows(ResponseStatusException.class, () -> service.create(complaint));

        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void update_closedComplaint_returns409() {
        Complaint closed = new Complaint();
        closed.setStatus(ComplaintStatus.CLOSED);
        when(repository.findById(1L)).thenReturn(Optional.of(closed));

        ResponseStatusException error =
                assertThrows(ResponseStatusException.class, () -> service.update(1L, new Complaint()));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(repository, never()).save(any());
    }
}
