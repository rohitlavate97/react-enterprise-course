package dev.ekart.auth;

import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class UserRepository {
    static final String BY_EMAIL = """
            SELECT id, email, full_name, password_hash, role FROM app_user WHERE email = lower(:email)""";
    static final String STAFF = """
            SELECT id, full_name, email, role FROM app_user WHERE role IS NOT NULL ORDER BY full_name""";

    public record User(UUID id, String email, String fullName, String passwordHash, String role) {
        public boolean isStaff() { return role != null; }
    }

    private final JdbcClient jdbc;

    public UserRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public Optional<User> byEmail(String email) {
        return jdbc.sql(BY_EMAIL).param("email", email).query((rs, n) -> new User(
                rs.getObject("id", UUID.class), rs.getString("email"), rs.getString("full_name"),
                rs.getString("password_hash"), rs.getString("role"))).optional();
    }

    public java.util.List<java.util.Map<String, Object>> staff() {
        return jdbc.sql(STAFF).query().listOfRows();
    }
}
