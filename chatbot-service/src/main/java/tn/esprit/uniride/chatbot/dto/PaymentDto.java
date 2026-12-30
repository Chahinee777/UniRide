package tn.esprit.uniride.chatbot.dto;

import java.math.BigDecimal;

public record PaymentDto(Long id, Long bookingId, Long userId, BigDecimal amount, String method, String status) {
}
