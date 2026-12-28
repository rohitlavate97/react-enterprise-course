package dev.ekart;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import dev.ekart.payment.WebhookSignature;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

/**
 * The checkout flow against a real PostgreSQL in a container: the same
 * scenarios as the storefront's src/mock/checkout.test.ts, so mock and
 * backend are held to one behaviour.
 */
@SpringBootTest(properties = {
        "ekart.jwt.secret=ZTJlLW9ubHktand0LXNlY3JldC1ub3QtZm9yLXByb2R1Y3Rpb24hIQ==",
        "ekart.payments.webhook-secret=whsec_test"})
@AutoConfigureMockMvc
@Testcontainers
class CheckoutFlowTest {
    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:16-alpine");

    @Autowired MockMvc mvc;
    @Autowired WebhookSignature signature;

    static final String KURTA = "6e0c0017-1b2a-4c3d-9e8f-000000000017";
    static final String ADDRESS = """
            {"shippingAddress":{"fullName":"Rohit Patil","line1":"12 Station Road","city":"Ichalkaranji","pincode":"416115","phone":"9876543210"}}""";

    String signIn() throws Exception {
        var body = mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"rohit@example.com\",\"password\":\"ekart-demo-2026\"}"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return "Bearer " + JsonPath.read(body, "$.accessToken");
    }

    String fillCart(String cartId) throws Exception {
        mvc.perform(post("/api/v1/cart/items").header("X-Cart-Id", cartId).contentType(MediaType.APPLICATION_JSON)
                .content("{\"productId\":\"" + KURTA + "\",\"quantity\":2}")).andExpect(status().isOk());
        return cartId;
    }

    @Test
    void retriedCheckoutCreatesOneOrderAndASignedWebhookPaysIt() throws Exception {
        String token = signIn();
        String cart = fillCart(UUID.randomUUID().toString());
        String key = UUID.randomUUID().toString();

        String first = mvc.perform(post("/api/v1/checkout").header("Authorization", token).header("X-Cart-Id", cart)
                        .header("Idempotency-Key", key).contentType(MediaType.APPLICATION_JSON).content(ADDRESS))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.order.status").value("PENDING_PAYMENT"))
                .andExpect(jsonPath("$.order.total.amount").value("1798.00"))
                .andReturn().getResponse().getContentAsString();
        String orderId = JsonPath.read(first, "$.order.id");

        mvc.perform(post("/api/v1/checkout").header("Authorization", token).header("X-Cart-Id", cart)
                        .header("Idempotency-Key", key).contentType(MediaType.APPLICATION_JSON).content(ADDRESS))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.order.id").value(orderId));

        String event = """
                {"id":"evt_%s","type":"payment.succeeded","data":{"orderId":"%s","amount":"1798.00"}}"""
                .formatted(UUID.randomUUID().toString().replace("-", ""), orderId);
        mvc.perform(post("/api/v1/payments/webhook").header(WebhookSignature.HEADER, "t=1,v1=" + "0".repeat(64)).content(event))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/v1/payments/webhook").header(WebhookSignature.HEADER, signature.sign(event)).content(event))
                .andExpect(status().isOk());
        mvc.perform(post("/api/v1/payments/webhook").header(WebhookSignature.HEADER, signature.sign(event)).content(event))
                .andExpect(jsonPath("$.duplicate").value(true));

        mvc.perform(get("/api/v1/orders/" + orderId).header("Authorization", token))
                .andExpect(jsonPath("$.status").value("PAID"));
        mvc.perform(get("/api/v1/cart").header("X-Cart-Id", cart)).andExpect(jsonPath("$.itemCount").value(0));
    }

    @Test
    void anEditorCannotChangeAPrice() throws Exception {
        var body = mvc.perform(post("/api/v1/admin/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"kabir@ekart.dev\",\"password\":\"admin-demo-2026\"}"))
                .andReturn().getResponse().getContentAsString();
        String token = "Bearer " + JsonPath.read(body, "$.accessToken");
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch("/api/v1/admin/products/" + KURTA)
                        .header("Authorization", token).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"price\":{\"amount\":\"1.00\",\"currency\":\"INR\"}}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("MISSING_PERMISSION"));
        mvc.perform(post("/api/v1/admin/orders/" + UUID.randomUUID() + "/refund").header("Authorization", token))
                .andExpect(status().isForbidden());
    }
}
