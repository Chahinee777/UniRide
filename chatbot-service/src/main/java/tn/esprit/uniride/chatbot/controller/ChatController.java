package tn.esprit.uniride.chatbot.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ProblemDetail;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.*;
import tn.esprit.uniride.chatbot.dto.ChatRequest;
import tn.esprit.uniride.chatbot.dto.ChatResponse;
import tn.esprit.uniride.chatbot.service.ChatService;

@RestController
@RequestMapping("/api/chat")
@Tag(name = "MS8 - Chatbot", description = "Carpooling assistant (Groq)")
@ApiResponse(responseCode = "401", description = "No token, or invalid token", content = @Content)
@ApiResponse(responseCode = "403", description = "The role of the user does not allow this", content = @Content)
public class ChatController {

    private final ChatService service;

    public ChatController(ChatService service) {
        this.service = service;
    }

    @Operation(summary = "Ask a question about carpooling")
    @ApiResponse(responseCode = "200", description = "OK")
    @ApiResponse(responseCode = "400", description = "Empty or too long question",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ProblemDetail.class)))
    @ApiResponse(responseCode = "429", description = "Limit of the free Groq plan reached",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ProblemDetail.class)))
    @ApiResponse(responseCode = "502", description = "Groq did not answer correctly",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ProblemDetail.class)))
    @ApiResponse(responseCode = "503", description = "No Groq key, or user-service is unavailable",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ProblemDetail.class)))
    @PostMapping
    public ChatResponse chat(@Valid @RequestBody ChatRequest request, JwtAuthenticationToken auth) {
        boolean admin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_admin"));
        return new ChatResponse(service.answer(request, auth.getToken().getClaimAsString("email"), admin));
    }
}
