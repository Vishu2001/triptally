package dev.vishal.triptally.common.exception;

/**
 * The request named something the catalog doesn't have (zone, destination, comfort tier).
 * Mapped to 400 by {@link GlobalExceptionHandler}, with the field name in "errors".
 */
public class UnknownOptionException extends RuntimeException {

    private final String field;

    public UnknownOptionException(String field, String value) {
        super("Unknown " + field + ": " + value);
        this.field = field;
    }

    public String field() {
        return field;
    }
}
