package tn.esprit.uniride.review.service;

import tn.esprit.uniride.review.entity.Review;
import tn.esprit.uniride.review.repository.ReviewRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository repository;

    public ReviewService(ReviewRepository repository) {
        this.repository = repository;
    }

    public List<Review> findAll() {
        return repository.findAll();
    }

    public Review findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Review not found with id " + id));
    }

    public Review create(Review review) {
        review.setId(null);
        return repository.save(review);
    }

    public Review update(Long id, Review review) {
        Review existing = findById(id);
        existing.setRideId(review.getRideId());
        existing.setReviewerId(review.getReviewerId());
        existing.setDriverId(review.getDriverId());
        existing.setRating(review.getRating());
        existing.setComment(review.getComment());
        return repository.save(existing);
    }

    public void delete(Long id) {
        Review existing = findById(id);
        repository.delete(existing);
    }
}
