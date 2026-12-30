package tn.esprit.uniride.complaint.dto;

import tn.esprit.uniride.complaint.entity.Complaint;
import tn.esprit.uniride.complaint.entity.ComplaintStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** What the client sends to create or update a complaint. */
public record ComplaintRequest(
        @NotNull @Schema(example = "2") Long userId,
        @Schema(example = "1") Long rideId,
        @NotBlank @Size(max = 255) @Schema(example = "Late driver") String subject,
        @NotBlank @Size(max = 2000) @Schema(example = "The driver was 30 minutes late") String description,
        @Schema(example = "OPEN", description = "OPEN if omitted") ComplaintStatus status,
        @Size(max = 2000) String response
) {

    public Complaint toEntity() {
        Complaint complaint = new Complaint();
        complaint.setUserId(userId);
        complaint.setRideId(rideId);
        complaint.setSubject(subject);
        complaint.setDescription(description);
        if (status != null) {
            complaint.setStatus(status);
        }
        complaint.setResponse(response);
        return complaint;
    }
}
