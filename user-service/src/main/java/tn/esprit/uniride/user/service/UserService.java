package tn.esprit.uniride.user.service;

import tn.esprit.uniride.user.entity.User;
import tn.esprit.uniride.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class UserService {

    private final UserRepository repository;

    public UserService(UserRepository repository) {
        this.repository = repository;
    }

    public List<User> findAll() {
        return repository.findAll();
    }

    public User findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found with id " + id));
    }

    public User create(User user) {
        user.setId(null);
        checkEmailIsFree(user.getEmail(), null);
        return repository.save(user);
    }

    public User update(Long id, User user) {
        User existing = findById(id);
        checkEmailIsFree(user.getEmail(), id);
        existing.setFirstName(user.getFirstName());
        existing.setLastName(user.getLastName());
        existing.setEmail(user.getEmail());
        existing.setPhone(user.getPhone());
        existing.setUniversity(user.getUniversity());
        existing.setRole(user.getRole());
        return repository.save(existing);
    }

    public void delete(Long id) {
        User existing = findById(id);
        repository.delete(existing);
    }

    /** Two users cannot have the same email (ownId = the user being updated, who may keep theirs). */
    private void checkEmailIsFree(String email, Long ownId) {
        repository.findByEmail(email).ifPresent(other -> {
            if (!other.getId().equals(ownId)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already used: " + email);
            }
        });
    }
}
