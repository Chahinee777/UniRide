package tn.esprit.uniride.user.dto;

import tn.esprit.uniride.user.entity.Role;
import tn.esprit.uniride.user.entity.User;

import java.time.LocalDateTime;

/** What the API returns for a user. */
public record UserResponse(
        Long id, String firstName, String lastName, String email, String phone, String university, Role role,
        LocalDateTime createdAt
) {

    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(), user.getFirstName(), user.getLastName(), user.getEmail(), user.getPhone(),
                user.getUniversity(), user.getRole(), user.getCreatedAt());
    }
}
