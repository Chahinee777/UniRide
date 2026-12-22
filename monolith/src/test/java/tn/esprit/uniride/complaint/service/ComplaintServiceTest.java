package tn.esprit.uniride.complaint.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import tn.esprit.uniride.complaint.entity.Complaint;
import tn.esprit.uniride.complaint.entity.ComplaintStatus;
import tn.esprit.uniride.complaint.repository.ComplaintRepository;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class ComplaintServiceTest {

    @Mock ComplaintRepository repository;
    @InjectMocks ComplaintService service;

    private static Complaint sample() {
        Complaint complaint = new Complaint();
        complaint.setUserId(4L);
        complaint.setRideId(3L);
        complaint.setSubject("Retard");
        complaint.setDescription("30 minutes");
        complaint.setStatus(ComplaintStatus.RESOLVED);
        complaint.setResponse("Traite");
        return complaint;
    }

    @Test
    void createIgnoresTheIdSentByTheClient() {
        Complaint sent = sample();
        sent.setId(99L);
        given(repository.save(any(Complaint.class))).willAnswer(call -> {
            Complaint saved = call.getArgument(0);
            assertThat(saved.getId()).isNull();   // the database chooses the id
            saved.setId(10L);
            return saved;
        });

        assertThat(service.create(sent).getId()).isEqualTo(10L);
    }

    @Test
    void updateCopiesEveryFieldAndKeepsTheId() {
        Complaint existing = new Complaint();
        existing.setId(1L);
        given(repository.findById(1L)).willReturn(Optional.of(existing));
        given(repository.save(existing)).willReturn(existing);

        Complaint updated = service.update(1L, sample());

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
