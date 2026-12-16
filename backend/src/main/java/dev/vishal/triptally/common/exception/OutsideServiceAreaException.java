package dev.vishal.triptally.common.exception;

/**
 * The traveller's location isn't near any place TripTally plans trips from.
 * Mapped to 422 by {@link GlobalExceptionHandler}: the request is well-formed, we just can't serve it yet.
 */
public class OutsideServiceAreaException extends RuntimeException {

    public OutsideServiceAreaException(String nearestCity, long kmAway) {
        super("TripTally plans trips from Delhi NCR and a few big cities for now. The nearest one, " + nearestCity
                + ", is about " + kmAway + " km from you: pick a starting point instead.");
    }
}
