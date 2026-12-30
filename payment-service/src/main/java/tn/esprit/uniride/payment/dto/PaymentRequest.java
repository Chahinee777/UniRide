package tn.esprit.uniride.payment.dto;

import tn.esprit.uniride.payment.entity.Payment;
import tn.esprit.uniride.payment.entity.PaymentMethod;
import tn.esprit.uniride.payment.entity.PaymentStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

/** What the client sends to create or update a payment. */
public record PaymentRequest(
        @NotNull @Schema(example = "1") Long bookingId,
        @NotNull @Schema(example = "2") Long userId,
        @NotNull @DecimalMin("0.0") @Schema(example = "5.0") BigDecimal amount,
        @NotNull @Schema(example = "CARD") PaymentMethod method,
        @Schema(example = "PENDING", description = "PENDING if omitted") PaymentStatus status,
        @Size(max = 255) @Schema(example = "TX-1001") String transactionRef
) {

    public Payment toEntity() {
        Payment payment = new Payment();
        payment.setBookingId(bookingId);
        payment.setUserId(userId);
        payment.setAmount(amount);
        payment.setMethod(method);
        if (status != null) {
            payment.setStatus(status);
        }
        payment.setTransactionRef(transactionRef);
        return payment;
    }
}
