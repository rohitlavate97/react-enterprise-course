package dev.ekart.checkout;

import dev.ekart.common.ApiException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CheckoutController {
    private final CheckoutService checkout;

    public CheckoutController(CheckoutService checkout) {
        this.checkout = checkout;
    }

    record Address(@NotBlank @Size(min = 2, max = 80) String fullName, @NotBlank @Size(min = 5, max = 120) String line1,
                   @NotBlank @Size(min = 2, max = 60) String city, @NotNull @Pattern(regexp = "[1-9]\\d{5}") String pincode,
                   @NotNull @Pattern(regexp = "[6-9]\\d{9}") String phone) {}

    record CheckoutRequest(@NotNull @Valid Address shippingAddress) {}

    @PostMapping("/api/v1/checkout")
    ResponseEntity<String> checkout(@AuthenticationPrincipal Jwt jwt,
                                    @RequestHeader(name = "X-Cart-Id", required = false) String cartId,
                                    @RequestHeader(name = "Idempotency-Key", required = false) String key,
                                    @Valid @RequestBody CheckoutRequest body) {
        if (key == null || key.length() < 16 || key.length() > 64) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "IDEMPOTENCY_KEY_REQUIRED", "Idempotency-Key header required");
        }
        UUID cart;
        try {
            cart = UUID.fromString(String.valueOf(cartId));
        } catch (IllegalArgumentException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "CART_ID_REQUIRED", "Missing cart id");
        }
        var a = body.shippingAddress();
        var result = checkout.checkout(UUID.fromString(jwt.getSubject()), cart, key, Map.of(
                "fullName", a.fullName(), "line1", a.line1(), "city", a.city(), "pincode", a.pincode(), "phone", a.phone()));
        return ResponseEntity.status(result.status()).contentType(MediaType.APPLICATION_JSON).body(result.body());
    }
}
