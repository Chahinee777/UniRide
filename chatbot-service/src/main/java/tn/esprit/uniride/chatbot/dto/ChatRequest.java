package tn.esprit.uniride.chatbot.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

/** The question, plus the previous messages of the conversation (kept by the front-end, nothing is stored here). */
public record ChatRequest(@NotBlank @Size(max = 500) @Schema(example = "Which rides still have seats?") String message,
                          @Size(max = 6) @Schema(example = "[]") List<@Valid @NotNull Turn> history) {

    public record Turn(@NotNull @Pattern(regexp = "user|assistant") String role,
                       @NotBlank @Size(max = 4000) String content) {
    }
}
