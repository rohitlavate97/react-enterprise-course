package dev.ekart.checkout;

import dev.ekart.cart.CartService;
import dev.ekart.common.ApiException;
import dev.ekart.common.Money;
import dev.ekart.orders.OrderController.OrderDto;
import dev.ekart.payment.PaymentGateway;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

/**
 * Turns a cart into a pending order and a payment session, exactly once per
 * idempotency key. Everything happens in one transaction: if any step fails
 * (empty cart, stock gone, provider down) the key, the order and the stock
 * reservation all roll back, and the customer can simply retry.
 */
@Service
public class CheckoutService {
    /**
     * Claims the key. If another request holds it, PostgreSQL makes this
     * INSERT wait until that transaction ends, so two concurrent retries can
     * never both create an order.
     */
    static final String CLAIM_KEY = """
            INSERT INTO idempotency_key (user_id, key, fingerprint) VALUES (:userId, :key, :fingerprint)
            ON CONFLICT (user_id, key) DO NOTHING""";
    static final String READ_KEY = """
            SELECT fingerprint, response_status, CAST(response_body AS TEXT) AS response_body
            FROM idempotency_key WHERE user_id = :userId AND key = :key""";
    static final String STORE_RESPONSE = """
            UPDATE idempotency_key SET response_status = :status, response_body = CAST(:body AS JSONB)
            WHERE user_id = :userId AND key = :key""";
    /** Reserves stock only if enough is left: 0 rows updated means someone bought it first. */
    static final String RESERVE_STOCK = """
            UPDATE product SET stock = stock - :quantity, updated_at = now()
            WHERE id = :productId AND active AND stock >= :quantity""";
    static final String NEXT_NUMBER = """
            SELECT 'EK-' || to_char(now(), 'YYYY') || '-' || nextval('order_number_seq')""";
    static final String INSERT_ORDER = """
            INSERT INTO customer_order (id, number, user_id, cart_id, status, total_paise, item_count, shipping_address)
            VALUES (:id, :number, :userId, :cartId, 'PENDING_PAYMENT', :total, :itemCount, CAST(:address AS JSONB))
            RETURNING placed_at""";
    static final String INSERT_LINE = """
            INSERT INTO order_line (order_id, product_id, name, price_paise, quantity)
            VALUES (:orderId, :productId, :name, :price, :quantity)""";
    static final String INSERT_SESSION = """
            INSERT INTO payment_session (id, order_id, amount_paise, status) VALUES (:id, :orderId, :amount, 'open')""";

    public record Result(int status, String body) {}

    private final JdbcClient jdbc;
    private final CartService carts;
    private final PaymentGateway gateway;
    private final JsonMapper json;

    public CheckoutService(JdbcClient jdbc, CartService carts, PaymentGateway gateway, JsonMapper json) {
        this.jdbc = jdbc;
        this.carts = carts;
        this.gateway = gateway;
        this.json = json;
    }

    @Transactional
    public Result checkout(UUID userId, UUID cartId, String key, Map<String, String> address) {
        String addressJson = json.writeValueAsString(new java.util.TreeMap<>(address)); // sorted: stable fingerprint
        String fingerprint = sha256(cartId + "|" + addressJson);

        if (jdbc.sql(CLAIM_KEY).param("userId", userId).param("key", key).param("fingerprint", fingerprint).update() == 0) {
            var previous = jdbc.sql(READ_KEY).param("userId", userId).param("key", key).query().singleRow();
            if (!fingerprint.equals(previous.get("fingerprint"))) {
                throw new ApiException(HttpStatus.UNPROCESSABLE_CONTENT, "IDEMPOTENCY_KEY_REUSED",
                        "Idempotency key reused", "This key was used for a different request.");
            }
            if (previous.get("response_status") == null) {
                throw new ApiException(HttpStatus.CONFLICT, "REQUEST_IN_PROGRESS", "The first request is still running");
            }
            return new Result(((Number) previous.get("response_status")).intValue(), (String) previous.get("response_body"));
        }

        var priced = carts.price(cartId);
        if (priced.lines().isEmpty()) throw new ApiException(HttpStatus.CONFLICT, "CART_EMPTY", "Your cart is empty");
        for (var line : priced.lines()) {
            int reserved = jdbc.sql(RESERVE_STOCK).param("quantity", line.quantity()).param("productId", line.productId()).update();
            if (reserved == 0) {
                throw new ApiException(HttpStatus.CONFLICT, "INSUFFICIENT_STOCK", "Not enough stock",
                        line.name() + " has sold out since you added it.");
            }
        }

        UUID orderId = UUID.randomUUID();
        String number = jdbc.sql(NEXT_NUMBER).query(String.class).single();
        int itemCount = priced.cart().itemCount();
        Instant placedAt = jdbc.sql(INSERT_ORDER).param("id", orderId).param("number", number).param("userId", userId)
                .param("cartId", cartId).param("total", priced.totalPaise()).param("itemCount", itemCount)
                .param("address", addressJson).query(java.sql.Timestamp.class).single().toInstant();
        for (var line : priced.lines()) {
            jdbc.sql(INSERT_LINE).param("orderId", orderId).param("productId", line.productId()).param("name", line.name())
                    .param("price", line.pricePaise()).param("quantity", line.quantity()).update();
        }

        var session = gateway.createSession(orderId, number, priced.totalPaise(), "/checkout/complete?order=" + orderId);
        jdbc.sql(INSERT_SESSION).param("id", session.id()).param("orderId", orderId).param("amount", priced.totalPaise()).update();

        var order = new OrderDto(orderId.toString(), number, "PENDING_PAYMENT", placedAt, Money.ofPaise(priced.totalPaise()), itemCount);
        String body = json.writeValueAsString(Map.of(
                "order", order,
                "payment", Map.of("sessionId", session.id(), "redirectUrl", session.redirectUrl())));
        jdbc.sql(STORE_RESPONSE).param("status", 201).param("body", body).param("userId", userId).param("key", key).update();
        return new Result(201, body);
    }

    static String sha256(String value) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
