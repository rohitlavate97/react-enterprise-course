package dev.ekart.payment;

import dev.ekart.security.EkartProperties;
import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class PaymentsConfig {
    @Bean
    Clock clock() {
        return Clock.systemUTC();
    }

    @Bean
    WebhookSignature webhookSignature(EkartProperties properties, Clock clock) {
        return new WebhookSignature(properties.payments().webhookSecret(), clock);
    }
}
