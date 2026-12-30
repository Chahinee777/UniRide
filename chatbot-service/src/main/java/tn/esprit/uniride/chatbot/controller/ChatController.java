package tn.esprit.uniride.chatbot.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.*;
import tn.esprit.uniride.chatbot.dto.ChatRequest;
import tn.esprit.uniride.chatbot.dto.ChatResponse;
import tn.esprit.uniride.chatbot.service.ChatService;

@RestController
@RequestMapping("/api/chat")
@Tag(name = "MS8 - Chatbot", description = "Carpooling assistant (Groq)")
public class ChatController {

    private final ChatService service;

    public ChatController(ChatService service) {
        this.service = service;
    }

    @Operation(summary = "Ask a question about carpooling")
    @PostMapping
    public ChatResponse chat(@Valid @RequestBody ChatRequest request, JwtAuthenticationToken auth) {
        boolean admin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_admin"));
        return new ChatResponse(service.answer(request, auth.getToken().getClaimAsString("email"), admin));
    }
}
