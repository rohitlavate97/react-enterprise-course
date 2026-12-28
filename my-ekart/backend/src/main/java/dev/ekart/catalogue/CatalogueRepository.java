package dev.ekart.catalogue;

import dev.ekart.common.Money;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/**
 * Plain SQL through JdbcClient. Every statement here was run against the real
 * schema on PostgreSQL 16 (the course's SQL check); the Java around it is
 * mapping only.
 */
@Repository
public class CatalogueRepository {
    static final String CATEGORIES = """
            SELECT id, name, description FROM category ORDER BY name""";

    static final String PRODUCT_COLUMNS = """
            id, slug, name, category_id, description, price_paise, mrp_paise, rating, review_count, image, created_at""";

    /** Filters are optional: a NULL parameter switches its condition off. */
    static final String SEARCH_WHERE = """
            WHERE active
              AND (CAST(:category AS VARCHAR) IS NULL OR category_id = :category)
              AND price_paise BETWEEN :minPaise AND :maxPaise
              AND rating >= :rating
              AND (NOT :inStock OR stock > 0)
              AND (CAST(:q AS VARCHAR) IS NULL OR (name || ' ' || description) ILIKE '%' || :q || '%')""";

    static final String SEARCH = "SELECT " + PRODUCT_COLUMNS + " FROM product " + SEARCH_WHERE + """

            ORDER BY %s
            LIMIT :size OFFSET :offset""";

    static final String COUNT = "SELECT count(*) FROM product " + SEARCH_WHERE;

    static final String BY_SLUG = "SELECT " + PRODUCT_COLUMNS + " FROM product WHERE slug = :slug AND active";

    static final String STOCK = """
            SELECT id, stock FROM product WHERE slug = :slug AND active""";

    static final String REVIEWS = """
            SELECT r.id, r.author, r.rating, r.title, r.body, r.created_at
            FROM review r JOIN product p ON p.id = r.product_id
            WHERE p.slug = :slug ORDER BY r.created_at DESC LIMIT 20""";

    /** Whitelisted ORDER BY clauses: user input never reaches the SQL text. */
    static final Map<String, String> SORTS = Map.of(
            "price,asc", "price_paise ASC, id",
            "price,desc", "price_paise DESC, id",
            "rating,desc", "rating DESC, review_count DESC, id",
            "createdAt,desc", "created_at DESC, id",
            "popularity,desc", "review_count DESC, id");

    private final JdbcClient jdbc;

    public CatalogueRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public List<Map<String, Object>> categories() {
        return jdbc.sql(CATEGORIES).query().listOfRows();
    }

    public record Search(String q, String category, long minPaise, long maxPaise, double rating, boolean inStock,
                         String sort, int size, int page) {}

    public List<ProductDto> search(Search s) {
        String order = SORTS.getOrDefault(s.sort(), SORTS.get("popularity,desc"));
        return bind(jdbc.sql(SEARCH.formatted(order)), s)
                .param("size", s.size())
                .param("offset", s.page() * s.size())
                .query(CatalogueRepository::mapProduct).list();
    }

    public long count(Search s) {
        return bind(jdbc.sql(COUNT), s).query(Long.class).single();
    }

    private static JdbcClient.StatementSpec bind(JdbcClient.StatementSpec spec, Search s) {
        return spec.param("category", s.category())
                .param("minPaise", s.minPaise())
                .param("maxPaise", s.maxPaise())
                .param("rating", s.rating())
                .param("inStock", s.inStock())
                .param("q", s.q() == null || s.q().isBlank() ? null : s.q().trim());
    }

    public Optional<ProductDto> bySlug(String slug) {
        return jdbc.sql(BY_SLUG).param("slug", slug).query(CatalogueRepository::mapProduct).optional();
    }

    public Optional<Map<String, Object>> stock(String slug) {
        return jdbc.sql(STOCK).param("slug", slug).query().listOfRows().stream().findFirst();
    }

    public List<Map<String, Object>> reviews(String slug) {
        return jdbc.sql(REVIEWS).param("slug", slug).query().listOfRows();
    }

    /** Shared row mapper (also used by the cart). */
    public static ProductDto mapProduct(ResultSet rs, int row) throws SQLException {
        return new ProductDto(
                rs.getObject("id", UUID.class), rs.getString("slug"), rs.getString("name"),
                rs.getString("category_id"), rs.getString("description"),
                Money.ofPaise(rs.getLong("price_paise")), Money.ofPaise(rs.getLong("mrp_paise")),
                rs.getDouble("rating"), rs.getInt("review_count"), rs.getString("image"),
                rs.getTimestamp("created_at").toInstant());
    }
}
