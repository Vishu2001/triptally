package dev.vishal.triptally.common.exception;

/**
 * The traveller's location isn't near any place TripTally plans trips from.
 * Mapped to 422 by {@link GlobalExceptionHandler}: the request is well-formed, we just can't serve it yet.
 */
public class OutsideServiceAreaException extends RuntimeException {

    public OutsideServiceAreaException(String nearestCity, long kmAway) {
        super("We don't start trips from your area yet. The nearest city on our list, " + nearestCity
                + ", is about " + kmAway + " km from you: pick a starting city instead.");
    }
}
