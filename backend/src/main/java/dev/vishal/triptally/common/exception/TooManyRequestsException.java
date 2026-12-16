package dev.vishal.triptally.common.exception;

/** One visitor asked too often (429). */
public class TooManyRequestsException extends RuntimeException {

    public TooManyRequestsException(String message) {
        super(message);
    }
}
