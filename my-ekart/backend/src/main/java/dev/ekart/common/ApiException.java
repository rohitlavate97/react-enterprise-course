package dev.ekart.common;

import org.springframework.http.HttpStatus;

/** An expected failure with a stable machine-readable code (the contract's Problem Details "code"). */
public class ApiException extends RuntimeException {
    private final HttpStatus status;
    private final String code;
    private final String title;

    public ApiException(HttpStatus status, String code, String title, String detail) {
        super(detail != null ? detail : title);
        this.status = status;
        this.code = code;
        this.title = title;
    }

    public ApiException(HttpStatus status, String code, String title) {
        this(status, code, title, null);
    }

    public HttpStatus status() { return status; }
    public String code() { return code; }
    public String title() { return title; }
}
