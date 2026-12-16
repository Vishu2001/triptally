package dev.vishal.triptally.catalog.model;

import java.util.Map;
import java.util.Objects;

/**
 * One way of reaching a destination.
 * Public transport (train/bus/flight) uses hub, arrival, fares and lastMile.
 * A road trip (cab) only uses km and hours: the cab goes door to door.
 * Trains don't list fares: they're calculated from the fare table and the rail distance.
 *
 * @param fares   bus/flight fare per person, keyed by comfort tier; null value = "not offered at that tier"
 * @param station trains: code of the arrival station (e.g. DDN)
 * @param railKm  trains: rail distance from the Delhi hub, when known (else it's estimated)
 */
public record Route(
        String hub,
        String arrival,
        double hours,
        Map<String, Integer> fares,
        LastMile lastMile,
        Integer km,
        String station,
        Integer railKm
) {

    public Integer fareFor(String tierKey) {
        return fares == null ? null : fares.get(tierKey);
    }

    /** The cheapest ticket on this route, or null when it lists no fares. */
    public Integer lowestFare() {
        return fares == null ? null : fares.values().stream().filter(Objects::nonNull).min(Integer::compare).orElse(null);
    }
}
