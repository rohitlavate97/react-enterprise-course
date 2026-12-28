package dev.ekart.payment;

import dev.ekart.security.EkartProperties;
import java.util.UUID;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * SIMULATED provider: the "hosted page" is SimPayController in this app.
 * Enabled by ekart.payments.simulated=true (the default for this course).
 * Production would register a real gateway instead and set it to false.
 */
@Component
@ConditionalOnProperty(name = "ekart.payments.simulated", havingValue = "true")
public class SimulatedPaymentGateway implements PaymentGateway {
    private final EkartProperties properties;

    public SimulatedPaymentGateway(EkartProperties properties) {
        this.properties = properties;
    }

    @Override
    public Session createSession(UUID orderId, String orderNumber, long amountPaise, String returnPath) {
        String id = "ps_" + UUID.randomUUID().toString().replace("-", "");
        return new Session(id, properties.payments().publicUrl() + "/sim-pay/" + id);
    }
}
