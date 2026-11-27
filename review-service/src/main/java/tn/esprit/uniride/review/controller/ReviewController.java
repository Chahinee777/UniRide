package tn.esprit.uniride.review.controller;

import tn.esprit.uniride.review.entity.Review;
import tn.esprit.uniride.review.service.ReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@Tag(name = "MS6 - Review", description = "CRUD reviews")
public class ReviewController {

    private final ReviewService service;

    public ReviewController(ReviewService service) {
        this.service = service;
    }

    @Operation(summary = "List all")
    @GetMapping
    public List<Review> getAll() {
        return service.findAll();
    }

    @Operation(summary = "Get one by id (404 if missing)")
    @GetMapping("/{id}")
    public Review getById(@PathVariable Long id) {
        return service.findById(id);
    }

    @Operation(summary = "Create")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Review create(@Valid @RequestBody Review review) {
        return service.create(review);
    }

    @Operation(summary = "Update")
    @PutMapping("/{id}")
    public Review update(@PathVariable Long id, @Valid @RequestBody Review review) {
        return service.update(id, review);
    }

    @Operation(summary = "Delete")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
