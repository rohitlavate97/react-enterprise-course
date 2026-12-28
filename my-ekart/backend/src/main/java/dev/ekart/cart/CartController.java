package dev.ekart.cart;

import dev.ekart.common.ApiException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

/**
 * The cart id comes from the X-Cart-Id header, set only by the storefront's
 * server (from its httpOnly cookie). The browser never calls this API directly.
 */
@RestController
@RequestMapping("/api/v1/cart")
public class CartController {
    private final CartService carts;

    public CartController(CartService carts) {
        this.carts = carts;
    }

    record AddItem(@NotNull UUID productId, @Min(1) @Max(10) int quantity) {}
    record SetQuantity(@Min(1) @Max(10) int quantity) {}

    @GetMapping
    CartService.Cart get(@RequestHeader(name = "X-Cart-Id", required = false) String cartId) {
        return carts.price(cartId(cartId)).cart();
    }

    @PostMapping("/items")
    CartService.Cart add(@RequestHeader(name = "X-Cart-Id", required = false) String cartId, @Valid @RequestBody AddItem body) {
        return carts.add(cartId(cartId), body.productId(), body.quantity());
    }

    @PatchMapping("/items/{lineId}")
    CartService.Cart set(@RequestHeader(name = "X-Cart-Id", required = false) String cartId, @PathVariable UUID lineId,
                         @RequestBody SetQuantity body) {
        return carts.setQuantity(cartId(cartId), lineId, body.quantity());
    }

    @DeleteMapping("/items/{lineId}")
    CartService.Cart remove(@RequestHeader(name = "X-Cart-Id", required = false) String cartId, @PathVariable UUID lineId) {
        return carts.remove(cartId(cartId), lineId);
    }

    static UUID cartId(String header) {
        try {
            if (header != null) return UUID.fromString(header);
        } catch (IllegalArgumentException ignored) {
            // fall through
        }
        throw new ApiException(HttpStatus.BAD_REQUEST, "CART_ID_REQUIRED", "Missing cart id");
    }
}
