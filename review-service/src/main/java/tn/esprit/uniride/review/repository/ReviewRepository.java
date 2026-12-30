package tn.esprit.uniride.review.repository;

import tn.esprit.uniride.review.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByRideIdAndReviewerId(Long rideId, Long reviewerId);
}
