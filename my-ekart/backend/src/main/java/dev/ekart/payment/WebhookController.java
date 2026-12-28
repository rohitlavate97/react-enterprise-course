package dev.ekart.payment;

import dev.ekart.common.ApiException;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

/**
 * The provider's webhook. It has no user and no token: the signature is its
 * authentication, computed over the RAW body (so the body is read as a String,
 * before any JSON parsing could change it).
 */
@RestController
public class WebhookController {
    private final WebhookSignature signature;
    private final PaymentEventService events;

    public WebhookController(WebhookSignature signature, PaymentEventService events) {
        this.signature = signature;
        this.events = events;
    }

    @PostMapping("/api/v1/payments/webhook")
    Map<String, Object> receive(@RequestBody String rawBody,
                                @RequestHeader(name = WebhookSignature.HEADER, required = false) String header) {
        var result = signature.verify(rawBody, header);
        if (result != WebhookSignature.Result.OK) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "BAD_SIGNATURE", "Invalid signature", result.name().toLowerCase());
        }
        boolean applied = events.apply(rawBody);
        return applied ? Map.of("received", true) : Map.of("received", true, "duplicate", true);
    }
}
