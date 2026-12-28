package dev.ekart.admin;

import dev.ekart.auth.UserRepository;
import dev.ekart.common.ApiException;
import dev.ekart.common.Money;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

/**
 * The admin API. Each endpoint names the permission it needs; the field-level
 * price rule is checked in the method, because it depends on what changed.
 * Contract: my-ekart/admin/src/shared/api/contract.ts.
 */
@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {
    static final String PRODUCTS = """
            SELECT id, slug, name, category_id, price_paise, stock, active, updated_at FROM product
            WHERE name ILIKE '%' || :q || '%' ORDER BY name""";
    static final String PRODUCT = """
            SELECT id, slug, name, category_id, price_paise, stock, active, updated_at FROM product WHERE id = :id FOR UPDATE""";
    static final String UPDATE_PRODUCT = """
            UPDATE product SET name = :name, price_paise = :price, mrp_paise = GREATEST(mrp_paise, :price),
                   stock = :stock, active = :active, updated_at = now(), version = version + 1
            WHERE id = :id""";
    static final String ORDERS = """
            SELECT o.id, o.number, u.full_name AS customer, o.status, o.total_paise, o.placed_at
            FROM customer_order o JOIN app_user u ON u.id = o.user_id ORDER BY o.placed_at DESC LIMIT 200""";
    /** Only paid or later orders can be refunded, once. */
    static final String REFUND = """
            UPDATE customer_order SET status = 'REFUNDED'
            WHERE id = :id AND status IN ('PAID', 'PLACED', 'PACKED', 'SHIPPED', 'DELIVERED')
            RETURNING number, total_paise""";

    public record AdminProduct(String id, String slug, String name, String category, Money price, int stock,
                               boolean active, Instant updatedAt) {}

    public record ProductChanges(String name, Money price, Integer stock, Boolean active) {}

    private final JdbcClient jdbc;
    private final AuditLog audit;
    private final UserRepository users;

    public AdminController(JdbcClient jdbc, AuditLog audit, UserRepository users) {
        this.jdbc = jdbc;
        this.audit = audit;
        this.users = users;
    }

    @GetMapping("/products")
    @PreAuthorize("hasAuthority('product:read')")
    List<AdminProduct> products(@RequestParam(defaultValue = "") String q) {
        return jdbc.sql(PRODUCTS).param("q", q).query(AdminController::product).list();
    }

    @GetMapping("/products/{id}")
    @PreAuthorize("hasAuthority('product:read')")
    AdminProduct product(@PathVariable UUID id) {
        return jdbc.sql(PRODUCT.replace(" FOR UPDATE", "")).param("id", id).query(AdminController::product).optional()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", "Product not found"));
    }

    @PatchMapping("/products/{id}")
    @PreAuthorize("hasAuthority('product:write')")
    @Transactional
    AdminProduct update(@PathVariable UUID id, @RequestBody ProductChanges body, Authentication auth) {
        var current = jdbc.sql(PRODUCT).param("id", id).query(AdminController::product).optional()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", "Product not found"));
        long currentPrice = current.price().toPaise();
        long price = body.price() == null ? currentPrice : body.price().toPaise();
        boolean canPrice = auth.getAuthorities().stream().anyMatch(a -> "product:price".equals(a.getAuthority()));
        if (price != currentPrice && !canPrice) {
            throw new ApiException(HttpStatus.FORBIDDEN, "MISSING_PERMISSION", "Forbidden", "Changing a price requires product:price.");
        }
        String name = body.name() == null ? current.name() : body.name().trim();
        int stock = body.stock() == null ? current.stock() : body.stock();
        boolean active = body.active() == null ? current.active() : body.active();
        if (name.length() < 3) throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_NAME", "Invalid name");
        if (stock < 0) throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_STOCK", "Invalid stock");
        if (price <= 0) throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_PRICE", "Invalid price");

        List<String> changes = new ArrayList<>();
        if (!name.equals(current.name())) changes.add("name \"" + current.name() + "\" → \"" + name + "\"");
        if (price != currentPrice) changes.add("price " + current.price().amount() + " → " + Money.ofPaise(price).amount());
        if (stock != current.stock()) changes.add("stock " + current.stock() + " → " + stock);
        if (active != current.active()) changes.add(active ? "activated" : "deactivated");

        jdbc.sql(UPDATE_PRODUCT).param("name", name).param("price", price).param("stock", stock).param("active", active)
                .param("id", id).update();
        if (!changes.isEmpty()) audit.record(actor(auth), "product.updated", name, String.join(", ", changes));
        return product(id);
    }

    @GetMapping("/orders")
    @PreAuthorize("hasAuthority('order:read')")
    List<Map<String, Object>> orders() {
        return jdbc.sql(ORDERS).query((rs, n) -> Map.<String, Object>of(
                "id", rs.getString("id"), "number", rs.getString("number"), "customer", rs.getString("customer"),
                "status", rs.getString("status"), "total", Money.ofPaise(rs.getLong("total_paise")),
                "placedAt", rs.getTimestamp("placed_at").toInstant().toString())).list();
    }

    /**
     * SIMULATED refund: marks the order refunded and audits it. A real
     * integration calls the provider's refund API (with an idempotency key)
     * and marks the order REFUNDED when the refund webhook arrives.
     */
    @PostMapping("/orders/{id}/refund")
    @PreAuthorize("hasAuthority('order:refund')")
    @Transactional
    Map<String, Object> refund(@PathVariable UUID id, Authentication auth) {
        var row = jdbc.sql(REFUND).param("id", id).query().listOfRows().stream().findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.CONFLICT, "NOT_REFUNDABLE", "Order cannot be refunded"));
        String amount = Money.ofPaise(((Number) row.get("total_paise")).longValue()).amount();
        audit.record(actor(auth), "order.refunded", (String) row.get("number"), "₹" + amount + " refunded");
        return orders().stream().filter(o -> o.get("id").equals(id.toString())).findFirst().orElseThrow();
    }

    @GetMapping("/audit")
    @PreAuthorize("hasAuthority('audit:read')")
    List<Map<String, Object>> auditLog() {
        return audit.latest();
    }

    @GetMapping("/users")
    @PreAuthorize("hasAuthority('user:read')")
    List<Map<String, Object>> staff() {
        return users.staff().stream().map(u -> Map.<String, Object>of(
                "id", u.get("id").toString(), "name", u.get("full_name"), "email", u.get("email"), "role", u.get("role"))).toList();
    }

    private static String actor(Authentication auth) {
        return auth.getPrincipal() instanceof Jwt jwt ? jwt.getClaimAsString("name") : auth.getName();
    }

    static AdminProduct product(ResultSet rs, int n) throws SQLException {
        return new AdminProduct(rs.getString("id"), rs.getString("slug"), rs.getString("name"), rs.getString("category_id"),
                Money.ofPaise(rs.getLong("price_paise")), rs.getInt("stock"), rs.getBoolean("active"),
                rs.getTimestamp("updated_at").toInstant());
    }
}
