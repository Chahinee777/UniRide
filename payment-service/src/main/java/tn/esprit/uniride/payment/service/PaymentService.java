package tn.esprit.uniride.payment.service;

import tn.esprit.uniride.payment.entity.Payment;
import tn.esprit.uniride.payment.entity.PaymentStatus;
import tn.esprit.uniride.payment.repository.PaymentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository repository;

    public PaymentService(PaymentRepository repository) {
        this.repository = repository;
    }

    public List<Payment> findAll() {
        return repository.findAll();
    }

    public Payment findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found with id " + id));
    }

    public Payment create(Payment payment) {
        payment.setId(null);
        checkNotAlreadyPaid(payment.getBookingId(), null);
        checkRefund(null, payment.getStatus());
        return repository.save(payment);
    }

    public Payment update(Long id, Payment payment) {
        Payment existing = findById(id);
        if (payment.getStatus() == PaymentStatus.PAID) {
            checkNotAlreadyPaid(payment.getBookingId(), id);
        }
        checkRefund(existing.getStatus(), payment.getStatus());
        existing.setBookingId(payment.getBookingId());
        existing.setUserId(payment.getUserId());
        existing.setAmount(payment.getAmount());
        existing.setMethod(payment.getMethod());
        existing.setStatus(payment.getStatus());
        existing.setTransactionRef(payment.getTransactionRef());
        return repository.save(existing);
    }

    public void delete(Long id) {
        Payment existing = findById(id);
        repository.delete(existing);
    }

    /** A booking is paid only once (ownId = the payment being updated, which does not count). */
    private void checkNotAlreadyPaid(Long bookingId, Long ownId) {
        boolean paid = repository.findByBookingIdAndStatus(bookingId, PaymentStatus.PAID).stream()
                .anyMatch(other -> !other.getId().equals(ownId));
        if (paid) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Booking " + bookingId + " is already paid");
        }
    }

    /** Only a paid payment can be refunded (before = null for a new payment). */
    private void checkRefund(PaymentStatus before, PaymentStatus after) {
        if (after == PaymentStatus.REFUNDED && before != PaymentStatus.PAID && before != PaymentStatus.REFUNDED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only a paid payment can be refunded");
        }
    }
}
