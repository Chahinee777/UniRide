package tn.esprit.uniride.payment.dto;

import tn.esprit.uniride.payment.entity.Payment;
import tn.esprit.uniride.payment.entity.PaymentMethod;
import tn.esprit.uniride.payment.entity.PaymentStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** What the API returns for a payment. */
public record PaymentResponse(
        Long id, Long bookingId, Long userId, BigDecimal amount, PaymentMethod method, PaymentStatus status,
        String transactionRef, LocalDateTime createdAt
) {

    public static PaymentResponse from(Payment payment) {
        return new PaymentResponse(
                payment.getId(), payment.getBookingId(), payment.getUserId(), payment.getAmount(),
                payment.getMethod(), payment.getStatus(), payment.getTransactionRef(), payment.getCreatedAt());
    }
}
