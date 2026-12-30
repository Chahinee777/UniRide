package tn.esprit.uniride.ride.controller;

import tn.esprit.uniride.ride.dto.RideRequest;
import tn.esprit.uniride.ride.dto.RideResponse;
import tn.esprit.uniride.ride.service.RideService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rides")
@Tag(name = "MS2 - Ride", description = "CRUD rides")
@ApiResponse(responseCode = "401", description = "No token, or invalid token", content = @Content)
@ApiResponse(responseCode = "403", description = "The role of the user does not allow this", content = @Content)
public class RideController {

    private final RideService service;

    public RideController(RideService service) {
        this.service = service;
    }

    @Operation(summary = "List all rides")
    @ApiResponse(responseCode = "200", description = "OK")
    @GetMapping
    public List<RideResponse> getAll() {
        return service.findAll().stream().map(RideResponse::from).toList();
    }

    @Operation(summary = "Get one ride by id")
    @ApiResponse(responseCode = "200", description = "OK")
    @ApiResponse(responseCode = "404", description = "Ride not found",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ProblemDetail.class)))
    @GetMapping("/{id}")
    public RideResponse getById(@PathVariable Long id) {
        return RideResponse.from(service.findById(id));
    }

    @Operation(summary = "Create a ride (admin)")
    @ApiResponse(responseCode = "201", description = "Created")
    @ApiResponse(responseCode = "400", description = "Invalid field, departure in the past, or same departure and destination",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ProblemDetail.class)))
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RideResponse create(@Valid @RequestBody RideRequest request) {
        return RideResponse.from(service.create(request.toEntity()));
    }

    @Operation(summary = "Update a ride (admin)")
    @ApiResponse(responseCode = "200", description = "Updated")
    @ApiResponse(responseCode = "400", description = "Invalid field, or same departure and destination",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ProblemDetail.class)))
    @ApiResponse(responseCode = "404", description = "Ride not found",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ProblemDetail.class)))
    @ApiResponse(responseCode = "409", description = "The ride is already completed or cancelled",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ProblemDetail.class)))
    @PutMapping("/{id}")
    public RideResponse update(@PathVariable Long id, @Valid @RequestBody RideRequest request) {
        return RideResponse.from(service.update(id, request.toEntity()));
    }

    @Operation(summary = "Delete a ride (admin)")
    @ApiResponse(responseCode = "204", description = "Deleted")
    @ApiResponse(responseCode = "404", description = "Ride not found",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ProblemDetail.class)))
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
