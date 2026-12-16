package dev.vishal.triptally.common.exception;

import org.springframework.http.HttpStatus;

/** A request to /api/admin without the right token (401), or while admin is turned off (403). */
public class AdminAccessException extends RuntimeException {

    private final HttpStatus status;

    public AdminAccessException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus status() {
        return status;
    }
}
