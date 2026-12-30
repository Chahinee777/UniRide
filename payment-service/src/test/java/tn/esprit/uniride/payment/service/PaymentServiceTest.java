package tn.esprit.uniride.payment.service;

import tn.esprit.uniride.payment.entity.Payment;
import tn.esprit.uniride.payment.entity.PaymentStatus;
import tn.esprit.uniride.payment.repository.PaymentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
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
class PaymentServiceTest {

    @Mock
    private PaymentRepository repository;

    @InjectMocks
    private PaymentService service;

    @Test
    void findById_returnsTheExistingOne() {
        Payment existing = new Payment();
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
    void create_bookingAlreadyPaid_returns409() {
        Payment paid = new Payment();
        paid.setId(1L);
        when(repository.findByBookingIdAndStatus(5L, PaymentStatus.PAID)).thenReturn(List.of(paid));
        Payment second = new Payment();
        second.setBookingId(5L);

        ResponseStatusException error =
                assertThrows(ResponseStatusException.class, () -> service.create(second));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void update_refundOfAnUnpaidPayment_returns409() {
        when(repository.findById(1L)).thenReturn(Optional.of(new Payment())); // PENDING
        Payment refund = new Payment();
        refund.setStatus(PaymentStatus.REFUNDED);

        ResponseStatusException error =
                assertThrows(ResponseStatusException.class, () -> service.update(1L, refund));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(repository, never()).save(any());
    }
}
