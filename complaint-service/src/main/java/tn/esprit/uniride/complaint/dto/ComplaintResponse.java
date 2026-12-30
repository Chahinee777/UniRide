package tn.esprit.uniride.complaint.dto;

import tn.esprit.uniride.complaint.entity.Complaint;
import tn.esprit.uniride.complaint.entity.ComplaintStatus;

import java.time.LocalDateTime;

/** What the API returns for a complaint. */
public record ComplaintResponse(
        Long id, Long userId, Long rideId, String subject, String description, ComplaintStatus status,
        String response, LocalDateTime createdAt
) {

    public static ComplaintResponse from(Complaint complaint) {
        return new ComplaintResponse(
                complaint.getId(), complaint.getUserId(), complaint.getRideId(), complaint.getSubject(),
                complaint.getDescription(), complaint.getStatus(), complaint.getResponse(),
                complaint.getCreatedAt());
    }
}
