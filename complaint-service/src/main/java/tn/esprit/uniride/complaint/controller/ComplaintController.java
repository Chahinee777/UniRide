package tn.esprit.uniride.complaint.controller;

import tn.esprit.uniride.complaint.dto.ComplaintRequest;
import tn.esprit.uniride.complaint.dto.ComplaintResponse;
import tn.esprit.uniride.complaint.service.ComplaintService;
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
@RequestMapping("/api/complaints")
@Tag(name = "MS7 - Complaint", description = "CRUD complaints")
@ApiResponse(responseCode = "401", description = "No token, or invalid token", content = @Content)
@ApiResponse(responseCode = "403", description = "The role of the user does not allow this", content = @Content)
public class ComplaintController {

    private final ComplaintService service;

    public ComplaintController(ComplaintService service) {
        this.service = service;
    }

    @Operation(summary = "List all complaints")
    @ApiResponse(responseCode = "200", description = "OK")
    @GetMapping
    public List<ComplaintResponse> getAll() {
        return service.findAll().stream().map(ComplaintResponse::from).toList();
    }

    @Operation(summary = "Get one complaint by id")
    @ApiResponse(responseCode = "200", description = "OK")
    @ApiResponse(responseCode = "404", description = "Complaint not found",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ProblemDetail.class)))
    @GetMapping("/{id}")
    public ComplaintResponse getById(@PathVariable Long id) {
        return ComplaintResponse.from(service.findById(id));
    }

    @Operation(summary = "Create a complaint (admin)")
    @ApiResponse(responseCode = "201", description = "Created")
    @ApiResponse(responseCode = "400", description = "Invalid field, or RESOLVED without a response",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ProblemDetail.class)))
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ComplaintResponse create(@Valid @RequestBody ComplaintRequest request) {
        return ComplaintResponse.from(service.create(request.toEntity()));
    }

    @Operation(summary = "Update a complaint (admin)")
    @ApiResponse(responseCode = "200", description = "Updated")
    @ApiResponse(responseCode = "400", description = "Invalid field, or RESOLVED without a response",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ProblemDetail.class)))
    @ApiResponse(responseCode = "404", description = "Complaint not found",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ProblemDetail.class)))
    @ApiResponse(responseCode = "409", description = "The complaint is already closed",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ProblemDetail.class)))
    @PutMapping("/{id}")
    public ComplaintResponse update(@PathVariable Long id, @Valid @RequestBody ComplaintRequest request) {
        return ComplaintResponse.from(service.update(id, request.toEntity()));
    }

    @Operation(summary = "Delete a complaint (admin)")
    @ApiResponse(responseCode = "204", description = "Deleted")
    @ApiResponse(responseCode = "404", description = "Complaint not found",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ProblemDetail.class)))
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
