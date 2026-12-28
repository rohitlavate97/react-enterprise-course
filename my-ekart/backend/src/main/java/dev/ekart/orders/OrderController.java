package dev.ekart.orders;

import dev.ekart.common.ApiException;
import dev.ekart.common.Money;
import dev.ekart.common.PageDto;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** A customer's own orders. The user id comes from the verified token, never from the request. */
@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {
    static final String MINE = """
            SELECT id, number, status, placed_at, total_paise, item_count
            FROM customer_order WHERE user_id = :userId ORDER BY placed_at DESC LIMIT 50""";
    /** Someone else's order is "not found", so ids cannot be probed. */
    static final String ONE = """
            SELECT id, number, status, placed_at, total_paise, item_count
            FROM customer_order WHERE id = :orderId AND user_id = :userId""";

    public record OrderDto(String id, String number, String status, Instant placedAt, Money total, int itemCount) {}

    private final JdbcClient jdbc;

    public OrderController(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping
    PageDto<OrderDto> mine(@AuthenticationPrincipal Jwt jwt) {
        List<OrderDto> orders = jdbc.sql(MINE).param("userId", UUID.fromString(jwt.getSubject())).query(OrderController::map).list();
        return PageDto.of(orders, 50, 0, orders.size());
    }

    @GetMapping("/{orderId}")
    OrderDto one(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID orderId) {
        return jdbc.sql(ONE).param("orderId", orderId).param("userId", UUID.fromString(jwt.getSubject()))
                .query(OrderController::map).optional()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "ORDER_NOT_FOUND", "Order not found"));
    }

    static OrderDto map(ResultSet rs, int n) throws SQLException {
        return new OrderDto(rs.getString("id"), rs.getString("number"), rs.getString("status"),
                rs.getTimestamp("placed_at").toInstant(), Money.ofPaise(rs.getLong("total_paise")), rs.getInt("item_count"));
    }
}
