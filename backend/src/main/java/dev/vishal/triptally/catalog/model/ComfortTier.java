package dev.vishal.triptally.catalog.model;

/**
 * Comfort level the traveller picks. It decides the train class, hotel, food budget
 * and how premium the cabs are (cabMultiplier).
 *
 * @param busClass null when this tier never takes a bus
 */
public record ComfortTier(
        String key,
        String label,
        String hint,
        String trainClass,
        /** Fare-table class for trains: SL, 3A, 2A or 1A (null = never takes a train). */
        String trainClassCode,
        String busClass,
        String flightClass,
        String hotelLabel,
        int foodPerDay,
        int travelMeal,
        double cabMultiplier,
        double feeMultiplier,
        boolean allowsExtraBed
) {

    /** Seat class for a public-transport mode, or null if this tier doesn't use it. */
    public String travelClass(TravelMode mode) {
        return switch (mode) {
            case TRAIN -> trainClass;
            case BUS -> busClass;
            case FLIGHT -> flightClass;
            case CAB -> null;
        };
    }
}
