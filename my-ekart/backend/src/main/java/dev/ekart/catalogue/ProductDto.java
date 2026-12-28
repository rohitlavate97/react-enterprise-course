package dev.ekart.catalogue;

import dev.ekart.common.Money;
import java.time.Instant;
import java.util.UUID;

public record ProductDto(UUID id, String slug, String name, String category, String description,
                         Money price, Money mrp, double rating, int reviewCount, String image, Instant createdAt) {}
