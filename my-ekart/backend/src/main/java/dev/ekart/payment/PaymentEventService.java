package dev.ekart.payment;

import dev.ekart.common.ApiException;
import java.math.BigDecimal;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * Applies payment events. Providers deliver at least once and not always in
 * order, so this is idempotent (processed_event) and only moves an order out
 * of PENDING_PAYMENT. The amount is checked against the order, so a validly
 * signed event for the wrong amount changes nothing.
 */
@Service
public class PaymentEventService {
    private static final Logger log = LoggerFactory.getLogger(PaymentEventService.class);

    static final String MARK_PROCESSED = """
            INSERT INTO processed_event (id, type) VALUES (:id, :type) ON CONFLICT (id) DO NOTHING""";
    static final String LOCK_ORDER = """
            SELECT status, total_paise, cart_id FROM customer_order WHERE id = :orderId FOR UPDATE""";
    static final String SET_STATUS = """
            UPDATE customer_order SET status = :status WHERE id = :orderId AND status = 'PENDING_PAYMENT'""";
    static final String CLEAR_CART = "DELETE FROM cart_line WHERE cart_id = :cartId";
    /** A failed payment gives the reserved stock back. */
    static final String RESTOCK = """
            UPDATE product p SET stock = p.stock + l.quantity, updated_at = now()
            FROM order_line l WHERE l.order_id = :orderId AND p.id = l.product_id""";

    private final JdbcClient jdbc;
    private final JsonMapper json;

    public PaymentEventService(JdbcClient jdbc, JsonMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    /** @return false for a duplicate delivery. */
    @Transactional
    public boolean apply(String rawBody) {
        JsonNode event = json.readTree(rawBody);
        String eventId = event.path("id").asString();
        String type = event.path("type").asString();
        if (jdbc.sql(MARK_PROCESSED).param("id", eventId).param("type", type).update() == 0) return false;

        UUID orderId = UUID.fromString(event.path("data").path("orderId").asString());
        var order = jdbc.sql(LOCK_ORDER).param("orderId", orderId).query().listOfRows().stream().findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "ORDER_NOT_FOUND", "Order not found"));
        long amount = new BigDecimal(event.path("data").path("amount").asString()).movePointRight(2).longValueExact();
        if (amount != ((Number) order.get("total_paise")).longValue()) {
            log.warn("payment.amount_mismatch order={} event={}", orderId, eventId);
            throw new ApiException(HttpStatus.UNPROCESSABLE_CONTENT, "AMOUNT_MISMATCH", "Amount mismatch");
        }
        switch (type) {
            case "payment.succeeded" -> {
                if (jdbc.sql(SET_STATUS).param("status", "PAID").param("orderId", orderId).update() == 1
                        && order.get("cart_id") != null) {
                    jdbc.sql(CLEAR_CART).param("cartId", order.get("cart_id")).update();
                }
            }
            case "payment.failed" -> {
                if (jdbc.sql(SET_STATUS).param("status", "PAYMENT_FAILED").param("orderId", orderId).update() == 1) {
                    jdbc.sql(RESTOCK).param("orderId", orderId).update();
                }
            }
            default -> log.info("payment.event_ignored type={}", type);
        }
        log.info("payment.event_applied type={} order={}", type, orderId);
        return true;
    }
}
