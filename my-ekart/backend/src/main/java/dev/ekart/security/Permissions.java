package dev.ekart.security;

import java.util.List;
import java.util.Map;

/**
 * The role → permission mapping. It lives on the server only: tokens carry
 * the resulting permissions, and the admin UI reads them (Phase 19). It is
 * the same table as the admin app's mock (src/mocks/rbac.ts), and the same
 * matrix test runs against both.
 */
public final class Permissions {
    public static final Map<String, List<String>> BY_ROLE = Map.of(
            "ADMIN", List.of("product:read", "product:write", "product:price", "order:read", "order:refund", "user:read", "audit:read"),
            "CATALOG_MANAGER", List.of("product:read", "product:write", "product:price", "order:read", "audit:read"),
            "CATALOG_EDITOR", List.of("product:read", "product:write"),
            "SUPPORT", List.of("product:read", "order:read", "order:refund"));

    private Permissions() {}

    public static List<String> of(String role) {
        return role == null ? List.of() : BY_ROLE.getOrDefault(role, List.of());
    }
}
