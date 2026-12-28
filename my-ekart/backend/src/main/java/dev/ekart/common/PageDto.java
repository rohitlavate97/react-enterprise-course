package dev.ekart.common;

import java.util.List;

/** The Spring-style page shape of the contract: { content, page: { size, number, totalElements, totalPages } }. */
public record PageDto<T>(List<T> content, PageInfo page) {
    public record PageInfo(int size, int number, long totalElements, int totalPages) {}

    public static <T> PageDto<T> of(List<T> content, int size, int number, long total) {
        return new PageDto<>(content, new PageInfo(size, number, total, (int) Math.ceil(total / (double) size)));
    }
}
