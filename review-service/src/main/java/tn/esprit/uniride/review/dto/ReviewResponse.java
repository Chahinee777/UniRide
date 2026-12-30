package tn.esprit.uniride.review.dto;

import tn.esprit.uniride.review.entity.Review;

import java.time.LocalDateTime;

/** What the API returns for a review. */
public record ReviewResponse(
        Long id, Long rideId, Long reviewerId, Long driverId, Integer rating, String comment,
        LocalDateTime createdAt
) {

    public static ReviewResponse from(Review review) {
        return new ReviewResponse(
                review.getId(), review.getRideId(), review.getReviewerId(), review.getDriverId(),
                review.getRating(), review.getComment(), review.getCreatedAt());
    }
}
