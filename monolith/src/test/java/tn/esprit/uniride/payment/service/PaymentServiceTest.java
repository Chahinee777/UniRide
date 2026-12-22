package tn.esprit.uniride.payment.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import tn.esprit.uniride.payment.entity.Payment;
import tn.esprit.uniride.payment.entity.PaymentMethod;
import tn.esprit.uniride.payment.entity.PaymentStatus;
import tn.esprit.uniride.payment.repository.PaymentRepository;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class PaymentServiceTest {

    @Mock PaymentRepository repository;
    @InjectMocks PaymentService service;

    private static Payment sample() {
        Payment payment = new Payment();
        payment.setBookingId(5L);
        payment.setUserId(4L);
        payment.setAmount(new BigDecimal("25.00"));
        payment.setMethod(PaymentMethod.CARD);
        payment.setStatus(PaymentStatus.PAID);
        payment.setTransactionRef("TX-1");
        return payment;
    }

    @Test
    void createIgnoresTheIdSentByTheClient() {
        Payment sent = sample();
        sent.setId(99L);
        given(repository.save(any(Payment.class))).willAnswer(call -> {
            Payment saved = call.getArgument(0);
            assertThat(saved.getId()).isNull();   // the database chooses the id
            saved.setId(10L);
            return saved;
        });

        assertThat(service.create(sent).getId()).isEqualTo(10L);
    }

    @Test
    void updateCopiesEveryFieldAndKeepsTheId() {
        Payment existing = new Payment();
        existing.setId(1L);
        given(repository.findById(1L)).willReturn(Optional.of(existing));
        given(repository.save(existing)).willReturn(existing);

        Payment updated = service.update(1L, sample());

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
