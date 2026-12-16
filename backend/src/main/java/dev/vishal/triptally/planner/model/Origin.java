package dev.vishal.triptally.planner.model;

import java.util.Map;

import dev.vishal.triptally.catalog.model.City;
import dev.vishal.triptally.catalog.model.Station;

/**
 * Where the trip starts: a Delhi NCR area, another city, or the traveller's GPS location
 * (which becomes one of those two). The engine only needs road km to the departure points.
 *
 * @param nearestZone the Delhi area for a share link (null when starting from another city);
 *                    a share link never carries the exact coordinates, only the area or city
 * @param city        null when starting in Delhi NCR
 * @param homeStation the city's main station (null in Delhi NCR, which uses the catalog hubs)
 * @param kmToHub     road km to each departure point, keyed by hub key or station code
 */
public record Origin(String label, String nearestZone, City city, Station homeStation,
                     Map<String, Integer> kmToHub, boolean fromLocation) {

    /** Road km to a departure point when no figure is known (a typical city ride). */
    static final int DEFAULT_KM = 15;

    public boolean isDelhi() {
        return city == null;
    }

    public int distanceTo(String key) {
        return kmToHub.getOrDefault(key, DEFAULT_KM);
    }
}
