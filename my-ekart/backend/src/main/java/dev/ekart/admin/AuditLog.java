package dev.ekart.admin;

import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/** Append-only: this class can insert and read, and there is no update or delete anywhere. */
@Repository
public class AuditLog {
    static final String INSERT = """
            INSERT INTO audit_entry (actor, action, target, detail) VALUES (:actor, :action, :target, :detail)""";
    static final String LATEST = """
            SELECT id, at, actor, action, target, detail FROM audit_entry ORDER BY id DESC LIMIT 200""";

    private final JdbcClient jdbc;

    public AuditLog(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public void record(String actor, String action, String target, String detail) {
        jdbc.sql(INSERT).param("actor", actor).param("action", action).param("target", target).param("detail", detail).update();
    }

    public List<Map<String, Object>> latest() {
        return jdbc.sql(LATEST).query().listOfRows().stream().map(r -> Map.<String, Object>of(
                "id", r.get("id").toString(), "at", ((java.sql.Timestamp) r.get("at")).toInstant().toString(),
                "actor", r.get("actor"), "action", r.get("action"), "target", r.get("target"), "detail", r.get("detail")))
                .toList();
    }
}
