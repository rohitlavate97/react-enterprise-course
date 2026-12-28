package dev.ekart.catalogue;

import dev.ekart.common.ApiException;
import dev.ekart.common.PageDto;
import java.sql.Timestamp;
import java.util.List;
import java.util.Map;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class CatalogueController {
    private final CatalogueRepository repository;

    public CatalogueController(CatalogueRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/categories")
    List<Map<String, Object>> categories() {
        return repository.categories();
    }

    @GetMapping("/products")
    PageDto<ProductDto> products(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "0") long minPrice,
            @RequestParam(defaultValue = "100000000") long maxPrice,
            @RequestParam(defaultValue = "0") double rating,
            @RequestParam(defaultValue = "false") boolean inStock,
            @RequestParam(defaultValue = "popularity,desc") String sort,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "0") int page) {
        int safeSize = Math.clamp(size, 1, 48);
        var search = new CatalogueRepository.Search(q, category, minPrice * 100, maxPrice * 100, rating, inStock,
                sort, safeSize, Math.max(0, page));
        return PageDto.of(repository.search(search), safeSize, search.page(), repository.count(search));
    }

    @GetMapping("/products/{slug}")
    ResponseEntity<ProductDto> product(@PathVariable String slug) {
        return repository.bySlug(slug)
                .map(p -> ResponseEntity.ok().cacheControl(CacheControl.noCache()).body(p))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", "Product not found"));
    }

    @GetMapping("/products/{slug}/availability")
    Map<String, Object> availability(@PathVariable String slug) {
        var row = repository.stock(slug)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", "Product not found"));
        int stock = ((Number) row.get("stock")).intValue();
        return Map.of("productId", row.get("id"), "inStock", stock, "deliveryDays", stock > 20 ? 2 : 4);
    }

    @GetMapping("/products/{slug}/reviews")
    List<Map<String, Object>> reviews(@PathVariable String slug) {
        if (repository.bySlug(slug).isEmpty()) {
            throw new ApiException(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", "Product not found");
        }
        return repository.reviews(slug).stream().map(r -> Map.<String, Object>of(
                "id", r.get("id").toString(), "author", r.get("author"), "rating", r.get("rating"),
                "title", r.get("title"), "body", r.get("body"), "createdAt", ((Timestamp) r.get("created_at")).toInstant().toString())).toList();
    }
}
