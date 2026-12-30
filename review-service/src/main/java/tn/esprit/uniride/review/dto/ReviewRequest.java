package tn.esprit.uniride.review.dto;

import tn.esprit.uniride.review.entity.Review;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** What the client sends to create or update a review. */
public record ReviewRequest(
        @NotNull @Schema(example = "1") Long rideId,
        @NotNull @Schema(example = "2") Long reviewerId,
        @NotNull @Schema(example = "1") Long driverId,
        @NotNull @Min(1) @Max(5) @Schema(example = "5") Integer rating,
        @Size(max = 1000) @Schema(example = "On time and friendly") String comment
) {

    public Review toEntity() {
        Review review = new Review();
        review.setRideId(rideId);
        review.setReviewerId(reviewerId);
        review.setDriverId(driverId);
        review.setRating(rating);
        review.setComment(comment);
        return review;
    }
}
