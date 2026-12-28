package dev.ekart.payment;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;

/** The same cases as the storefront's src/mock/signature.test.ts. */
class WebhookSignatureTest {
    static final String BODY = "{\"id\":\"evt_1\",\"type\":\"payment.succeeded\"}";
    static final Instant NOW = Instant.parse("2026-12-28T09:00:00Z");

    static WebhookSignature at(Instant instant) {
        return new WebhookSignature("whsec_test", Clock.fixed(instant, ZoneOffset.UTC));
    }

    @Test
    void acceptsABodySignedWithTheSharedSecret() {
        assertThat(at(NOW).verify(BODY, at(NOW).sign(BODY))).isEqualTo(WebhookSignature.Result.OK);
    }

    @Test
    void refusesAChangedBodyOrAnotherSecret() {
        String header = at(NOW).sign(BODY);
        assertThat(at(NOW).verify(BODY.replace("succeeded", "failed"), header)).isEqualTo(WebhookSignature.Result.MISMATCH);
        var other = new WebhookSignature("whsec_other", Clock.fixed(NOW, ZoneOffset.UTC));
        assertThat(other.verify(BODY, header)).isEqualTo(WebhookSignature.Result.MISMATCH);
    }

    @Test
    void refusesMissingAndMalformedHeaders() {
        assertThat(at(NOW).verify(BODY, null)).isEqualTo(WebhookSignature.Result.MISSING);
        assertThat(at(NOW).verify(BODY, "t=abc,v1=zz")).isEqualTo(WebhookSignature.Result.MALFORMED);
    }

    @Test
    void refusesReplaysOlderThanFiveMinutes() {
        String header = at(NOW).sign(BODY);
        assertThat(at(NOW.plusSeconds(299)).verify(BODY, header)).isEqualTo(WebhookSignature.Result.OK);
        assertThat(at(NOW.plusSeconds(301)).verify(BODY, header)).isEqualTo(WebhookSignature.Result.EXPIRED);
    }

    @Test
    void matchesTheStorefrontMockByteForByte() {
        // The same vector is asserted in the storefront's signature.test.ts (and by Python's hmac module).
        assertThat(at(NOW).sign(BODY))
                .isEqualTo("t=1798448400,v1=1d06eaa754a9c2a66413a05b77ff5d5858522874d85085dabbbcc797cd4a772f");
    }
}
