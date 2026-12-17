package dev.vishal.triptally.planner.model;

import java.util.Map;
import java.util.Objects;

import dev.vishal.triptally.catalog.model.LastMile;

/**
 * One way of getting from a traveller's start to a destination, whichever city they start from.
 *
 * @param hubKey    where it leaves from, as {@link Origin#distanceTo} knows it; null for a road trip
 * @param arrival   station, stand or airport it reaches (for a road trip, the destination itself)
 * @param hours     on the train, bus or plane itself
 * @param fares     bus/flight fare per person by travel style; null value = not offered
 * @param lastMile  from there to the hotel; null for a road trip
 * @param km        by road (road trip) or by rail (train)
 * @param estimated the distance (train) or the fare (bus, flight) is worked out, not looked up
 * @param stops     flights: how many the usual one makes
 * @param flight    flights: which airports; null otherwise
 * @param stored    the catalog's own route from Delhi
 */
public record Leg(String hubKey, String hubName, String arrival, double hours, Map<String, Integer> fares, LastMile lastMile,
                  int km, boolean estimated, int stops, Flight flight, boolean stored) {

    public record Flight(String from, String to) {
    }

    public Integer fareFor(String tierKey) {
        return fares == null ? null : fares.get(tierKey);
    }

    public int lowestFare() {
        return fares.values().stream().filter(Objects::nonNull).min(Integer::compare).orElseThrow();
    }
}
