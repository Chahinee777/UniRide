package tn.esprit.uniride.chatbot.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

/** WRITE_ONLY: the email is read from user-service (to find the signed-in user) but never sent to Groq. */
public record UserDto(Long id, String firstName, String lastName, String university, String role,
                      @JsonProperty(access = JsonProperty.Access.WRITE_ONLY) String email) {
}
