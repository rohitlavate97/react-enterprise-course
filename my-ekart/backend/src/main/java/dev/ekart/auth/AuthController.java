package dev.ekart.auth;

import dev.ekart.common.ApiException;
import dev.ekart.security.Permissions;
import dev.ekart.security.TokenService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class AuthController {
    /** A real bcrypt hash of a random value: checked when the email is unknown, so timing does not reveal it. */
    private static final String DUMMY_HASH = "$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5BWX4Z3QzX4hW0o5FJdfL0NqSnG1a";

    private final UserRepository users;
    private final PasswordEncoder passwords;
    private final TokenService tokens;

    public AuthController(UserRepository users, PasswordEncoder passwords, TokenService tokens) {
        this.users = users;
        this.passwords = passwords;
        this.tokens = tokens;
    }

    record Login(@Email @NotBlank String email, @NotBlank String password) {}

    /** Customers (the storefront's BFF calls this). */
    @PostMapping("/auth/login")
    Map<String, Object> login(@Valid @RequestBody Login body) {
        var user = check(body).filter(u -> !u.isStaff()).orElseThrow(AuthController::badCredentials);
        String token = tokens.issue(user.id(), user.fullName(), user.email(), List.of());
        return Map.of(
                "user", Map.of("id", user.id(), "email", user.email(), "fullName", user.fullName()),
                "accessToken", token,
                "expiresIn", tokens.ttlSeconds());
    }

    /** Staff (the admin app). The token carries the role's permissions. */
    @PostMapping("/admin/auth/login")
    Map<String, Object> staffLogin(@Valid @RequestBody Login body) {
        var user = check(body).filter(UserRepository.User::isStaff).orElseThrow(AuthController::badCredentials);
        List<String> permissions = Permissions.of(user.role());
        String token = tokens.issue(user.id(), user.fullName(), user.email(), permissions);
        return Map.of(
                "user", Map.of("id", user.id().toString(), "name", user.fullName(), "role", user.role(), "permissions", permissions),
                "accessToken", token,
                "expiresIn", tokens.ttlSeconds());
    }

    private Optional<UserRepository.User> check(Login body) {
        var user = users.byEmail(body.email());
        boolean ok = passwords.matches(body.password(), user.map(UserRepository.User::passwordHash).orElse(DUMMY_HASH));
        return ok ? user : Optional.empty();
    }

    private static ApiException badCredentials() {
        return new ApiException(HttpStatus.UNAUTHORIZED, "BAD_CREDENTIALS", "Invalid email or password");
    }
}
