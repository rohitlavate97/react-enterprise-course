package dev.ekart.cart;

import dev.ekart.catalogue.CatalogueRepository;
import dev.ekart.catalogue.ProductDto;
import dev.ekart.common.ApiException;
import dev.ekart.common.Money;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Anonymous carts keyed by the storefront's cart cookie. Totals are always computed here. */
@Service
public class CartService {
    public static final int MAX_PER_LINE = 10;
    public static final long FREE_SHIPPING_FROM = 49_900;
    public static final long SHIPPING = 4_900;

    static final String LINES = """
            SELECT l.id AS line_id, l.quantity, p.id, p.slug, p.name, p.category_id, p.description, p.price_paise,
                   p.mrp_paise, p.rating, p.review_count, p.image, p.created_at, p.stock
            FROM cart_line l JOIN product p ON p.id = l.product_id
            WHERE l.cart_id = :cartId
            ORDER BY p.name""";

    /** Adds to an existing line or creates one, in one statement (no read-then-write race). */
    static final String ADD = """
            INSERT INTO cart_line (id, cart_id, product_id, quantity)
            VALUES (:id, :cartId, :productId, :quantity)
            ON CONFLICT (cart_id, product_id) DO UPDATE SET quantity = cart_line.quantity + EXCLUDED.quantity
            RETURNING quantity""";

    static final String PRODUCT_STOCK = "SELECT stock FROM product WHERE id = :productId AND active";
    static final String LINE_STOCK = """
            SELECT p.stock FROM cart_line l JOIN product p ON p.id = l.product_id
            WHERE l.id = :lineId AND l.cart_id = :cartId""";
    static final String SET_QUANTITY = "UPDATE cart_line SET quantity = :quantity WHERE id = :lineId AND cart_id = :cartId";
    static final String REMOVE = "DELETE FROM cart_line WHERE id = :lineId AND cart_id = :cartId";
    static final String CLEAR = "DELETE FROM cart_line WHERE cart_id = :cartId";

    public record Line(String id, ProductDto product, int quantity, Money lineTotal) {}
    public record Cart(String id, List<Line> items, Money subtotal, Money shipping, Money total, int itemCount) {}
    /** For checkout: the same totals in paise, plus stock per product. */
    public record Priced(Cart cart, long subtotalPaise, long totalPaise, List<PricedLine> lines) {}
    public record PricedLine(UUID productId, String name, long pricePaise, int quantity, int stock) {}

    private final JdbcClient jdbc;

    public CartService(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public Priced price(UUID cartId) {
        var rows = jdbc.sql(LINES).param("cartId", cartId).query((rs, n) -> new Object[] {
                rs.getObject("line_id", UUID.class).toString(), CatalogueRepository.mapProduct(rs, n),
                rs.getInt("quantity"), rs.getLong("price_paise"), rs.getInt("stock")}).list();
        long subtotal = 0;
        int count = 0;
        var items = new ArrayList<Line>();
        var priced = new ArrayList<PricedLine>();
        for (Object[] r : rows) {
            ProductDto p = (ProductDto) r[1];
            int qty = (int) r[2];
            long price = (long) r[3];
            subtotal += price * qty;
            count += qty;
            items.add(new Line((String) r[0], p, qty, Money.ofPaise(price * qty)));
            priced.add(new PricedLine(p.id(), p.name(), price, qty, (int) r[4]));
        }
        long shipping = subtotal == 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING;
        var cart = new Cart(cartId.toString(), items, Money.ofPaise(subtotal), Money.ofPaise(shipping),
                Money.ofPaise(subtotal + shipping), count);
        return new Priced(cart, subtotal, subtotal + shipping, priced);
    }

    @Transactional
    public Cart add(UUID cartId, UUID productId, int quantity) {
        if (quantity < 1) throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_QUANTITY", "Invalid quantity");
        Integer stock = jdbc.sql(PRODUCT_STOCK).param("productId", productId).query(Integer.class).optional()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", "Product not found"));
        int limit = Math.min(stock, MAX_PER_LINE);
        int next = jdbc.sql(ADD).param("id", UUID.randomUUID()).param("cartId", cartId)
                .param("productId", productId).param("quantity", quantity).query(Integer.class).single();
        if (next > limit) {
            // Throwing rolls the upsert back.
            throw new ApiException(HttpStatus.CONFLICT, "INSUFFICIENT_STOCK", "Not enough stock",
                    "Only " + limit + " can be ordered.");
        }
        return price(cartId).cart();
    }

    @Transactional
    public Cart setQuantity(UUID cartId, UUID lineId, int quantity) {
        int stock = jdbc.sql(LINE_STOCK).param("lineId", lineId).param("cartId", cartId).query(Integer.class).optional()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "CART_ITEM_NOT_FOUND", "Cart item not found"));
        if (quantity < 1 || quantity > Math.min(stock, MAX_PER_LINE)) {
            throw new ApiException(HttpStatus.CONFLICT, "INSUFFICIENT_STOCK", "Not enough stock");
        }
        jdbc.sql(SET_QUANTITY).param("quantity", quantity).param("lineId", lineId).param("cartId", cartId).update();
        return price(cartId).cart();
    }

    public Cart remove(UUID cartId, UUID lineId) {
        if (jdbc.sql(REMOVE).param("lineId", lineId).param("cartId", cartId).update() == 0) {
            throw new ApiException(HttpStatus.NOT_FOUND, "CART_ITEM_NOT_FOUND", "Cart item not found");
        }
        return price(cartId).cart();
    }

    public void clear(UUID cartId) {
        jdbc.sql(CLEAR).param("cartId", cartId).update();
    }
}
