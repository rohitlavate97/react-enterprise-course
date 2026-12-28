package dev.ekart.payment;

import java.util.UUID;

/**
 * The boundary to a payment provider. The SIMULATED implementation runs here;
 * a real one (Razorpay Orders, Stripe Checkout Sessions…) calls the
 * provider's API with a secret key and an idempotency key, and returns the
 * provider's hosted-checkout URL. Nothing else in the app changes.
 */
public interface PaymentGateway {
    record Session(String id, String redirectUrl) {}

    Session createSession(UUID orderId, String orderNumber, long amountPaise, String returnPath);
}
