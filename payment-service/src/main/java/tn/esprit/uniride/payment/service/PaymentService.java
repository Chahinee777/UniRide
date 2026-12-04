package tn.esprit.uniride.payment.service;

import tn.esprit.uniride.payment.entity.Payment;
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
        return repository.save(payment);
    }

    public Payment update(Long id, Payment payment) {
        Payment existing = findById(id);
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
}
