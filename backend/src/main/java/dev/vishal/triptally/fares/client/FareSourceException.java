package dev.vishal.triptally.fares.client;

/** The fare source didn't answer, or answered something we can't use. */
public class FareSourceException extends RuntimeException {

    public FareSourceException(String message) {
        super(message);
    }

    public FareSourceException(String message, Throwable cause) {
        super(message, cause);
    }
}
