package dev.ekart.payment;

import dev.ekart.security.EkartProperties;
import java.math.BigDecimal;
import java.net.URI;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.HtmlUtils;
import tools.jackson.databind.json.JsonMapper;

/**
 * The SIMULATED provider's hosted payment page and its webhook sender. A
 * real provider runs this on its own domain; here it lets the full flow
 * (redirect → pay → signed webhook → redirect back) run in docker compose.
 */
@RestController
@RequestMapping("/sim-pay")
@ConditionalOnProperty(name = "ekart.payments.simulated", havingValue = "true")
public class SimPayController {
    static final String SESSION = """
            SELECT s.id, s.order_id, s.amount_paise, s.status, o.number
            FROM payment_session s JOIN customer_order o ON o.id = s.order_id WHERE s.id = :id""";
    /** Completes a session once: a second press finds no 'open' row. */
    static final String COMPLETE = """
            UPDATE payment_session SET status = :outcome WHERE id = :id AND status = 'open'
            RETURNING order_id, amount_paise""";

    private final JdbcClient jdbc;
    private final WebhookSignature signature;
    private final JsonMapper json;
    private final EkartProperties properties;
    private final RestClient self;

    public SimPayController(JdbcClient jdbc, WebhookSignature signature, JsonMapper json, EkartProperties properties,
                            @org.springframework.beans.factory.annotation.Value("${server.port:8080}") int port) {
        this.jdbc = jdbc;
        this.signature = signature;
        this.json = json;
        this.properties = properties;
        this.self = RestClient.create("http://localhost:" + port);
    }

    @GetMapping(value = "/{id}", produces = MediaType.TEXT_HTML_VALUE)
    ResponseEntity<String> page(@PathVariable String id) {
        var row = jdbc.sql(SESSION).param("id", id).query().listOfRows().stream().findFirst();
        if (row.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("<h1>Unknown payment session</h1>");
        var s = row.get();
        String amount = "₹" + BigDecimal.valueOf(((Number) s.get("amount_paise")).longValue(), 2).toPlainString();
        String safeId = HtmlUtils.htmlEscape(id);
        String body = "open".equals(s.get("status"))
                ? """
                  <form method="post" action="/sim-pay/%1$s">
                    <button name="outcome" value="succeeded">Pay %2$s</button>
                    <button name="outcome" value="failed">Decline payment</button>
                  </form>""".formatted(safeId, amount)
                : "<p>This payment session is already " + HtmlUtils.htmlEscape(String.valueOf(s.get("status"))) + ".</p>";
        return ResponseEntity.ok()
                .header("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'")
                .body("""
                      <!doctype html><html lang="en"><meta charset="utf-8"><title>SimPay</title>
                      <body style="font-family:system-ui;max-width:28rem;margin:3rem auto">
                      <p><strong>SIMULATED PAYMENT PROVIDER – NO MONEY MOVES</strong></p>
                      <h1>SimPay</h1><p>Pay %s to My-Ekart for order %s.</p>%s</body></html>"""
                        .formatted(amount, HtmlUtils.htmlEscape(String.valueOf(s.get("number"))), body));
    }

    @PostMapping("/{id}")
    ResponseEntity<Void> complete(@PathVariable String id, @RequestParam String outcome) {
        String status = "succeeded".equals(outcome) ? "succeeded" : "failed";
        var done = jdbc.sql(COMPLETE).param("outcome", status).param("id", id).query().listOfRows().stream().findFirst();
        if (done.isEmpty()) return redirect(properties.payments().shopUrl() + "/account");
        UUID orderId = (UUID) done.get().get("order_id");
        String raw = json.writeValueAsString(Map.of(
                "id", "evt_" + UUID.randomUUID().toString().replace("-", ""),
                "type", status.equals("succeeded") ? "payment.succeeded" : "payment.failed",
                "created", Instant.now().toString(),
                "data", Map.of("sessionId", id, "orderId", orderId.toString(),
                        "amount", BigDecimal.valueOf(((Number) done.get().get("amount_paise")).longValue(), 2).toPlainString(),
                        "currency", "INR")));
        // Like a real provider: notify the backend over HTTP, signed, then send the customer back.
        self.post().uri("/api/v1/payments/webhook")
                .header(WebhookSignature.HEADER, signature.sign(raw))
                .contentType(MediaType.APPLICATION_JSON)
                .body(raw)
                .retrieve().toBodilessEntity();
        return redirect(properties.payments().shopUrl() + "/checkout/complete?order=" + orderId);
    }

    private static ResponseEntity<Void> redirect(String url) {
        return ResponseEntity.status(HttpStatus.SEE_OTHER).location(URI.create(url)).build();
    }
}
