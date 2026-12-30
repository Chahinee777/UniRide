package tn.esprit.uniride.user.dto;

import tn.esprit.uniride.user.entity.Role;
import tn.esprit.uniride.user.entity.User;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** What the client sends to create or update a user. */
public record UserRequest(
        @NotBlank @Size(max = 255) @Schema(example = "Amira") String firstName,
        @NotBlank @Size(max = 255) @Schema(example = "Ben Ali") String lastName,
        @NotBlank @Email @Size(max = 255) @Schema(example = "amira@esprit.tn") String email,
        @Size(max = 255) @Schema(example = "20123456") String phone,
        @Size(max = 255) @Schema(example = "ESPRIT") String university,
        @Schema(example = "STUDENT", description = "STUDENT if omitted") Role role
) {

    public User toEntity() {
        User user = new User();
        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setEmail(email);
        user.setPhone(phone);
        user.setUniversity(university);
        if (role != null) {
            user.setRole(role);
        }
        return user;
    }
}
