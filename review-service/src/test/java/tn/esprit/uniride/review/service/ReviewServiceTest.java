package tn.esprit.uniride.review.service;

import tn.esprit.uniride.review.entity.Review;
import tn.esprit.uniride.review.repository.ReviewRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Unit tests: the repository is a mock, so no database is needed. */
@ExtendWith(MockitoExtension.class)
class ReviewServiceTest {

    @Mock
    private ReviewRepository repository;

    @InjectMocks
    private ReviewService service;

    @Test
    void findById_returnsTheExistingOne() {
        Review existing = new Review();
        when(repository.findById(1L)).thenReturn(Optional.of(existing));

        assertSame(existing, service.findById(1L));
    }

    @Test
    void findById_unknownId_returns404() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        ResponseStatusException error =
                assertThrows(ResponseStatusException.class, () -> service.findById(99L));

        assertEquals(HttpStatus.NOT_FOUND, error.getStatusCode());
    }

    @Test
    void delete_unknownId_deletesNothing() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResponseStatusException.class, () -> service.delete(99L));

        verify(repository, never()).delete(any());
    }

    @Test
    void create_driverReviewsThemselves_returns400() {
        Review review = new Review();
        review.setRideId(3L);
        review.setReviewerId(1L);
        review.setDriverId(1L);

        ResponseStatusException error =
                assertThrows(ResponseStatusException.class, () -> service.create(review));

        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void create_secondReviewOfTheSameRide_returns409() {
        Review first = new Review();
        first.setId(1L);
        when(repository.findByRideIdAndReviewerId(3L, 1L)).thenReturn(List.of(first));
        Review review = new Review();
        review.setRideId(3L);
        review.setReviewerId(1L);
        review.setDriverId(2L);

        ResponseStatusException error =
                assertThrows(ResponseStatusException.class, () -> service.create(review));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(repository, never()).save(any());
    }
}
