package dev.ekart.security;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** Typed configuration (application.yml, prefix "ekart"); the app fails to start if a secret is missing. */
@ConfigurationProperties("ekart")
public record EkartProperties(Jwt jwt, Payments payments) {
    public record Jwt(String secret, Duration ttl) {
        public Jwt {
            if (secret == null || secret.isBlank()) throw new IllegalStateException("JWT_SECRET is not set");
        }
    }

    public record Payments(String webhookSecret, boolean simulated, String publicUrl, String shopUrl) {
        public Payments {
            if (webhookSecret == null || webhookSecret.isBlank()) {
                throw new IllegalStateException("PAYMENT_WEBHOOK_SECRET is not set");
            }
        }
    }
}
