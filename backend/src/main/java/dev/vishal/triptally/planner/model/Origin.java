package dev.vishal.triptally.planner.model;

import java.util.Map;

import dev.vishal.triptally.catalog.model.City;
import dev.vishal.triptally.catalog.model.GeoPoint;
import dev.vishal.triptally.catalog.model.Places;
import dev.vishal.triptally.catalog.model.Station;

/**
 * Where the trip starts: a Delhi NCR area, another city, or the traveller's GPS location
 * (which becomes one of those two). The engine only needs road km to the departure points.
 *
 * @param nearestZone the Delhi area for a share link (null when starting from another city);
 *                    a share link never carries the exact coordinates, only the area or city
 * @param city        the city whose station, airport and bus stand they use; null when starting in Delhi NCR
 * @param state       the state that city is in; null in Delhi NCR
 * @param homeStation the city's main station (null in Delhi NCR, which uses the catalog hubs, and where there are no trains)
 * @param kmToHub     road km to each departure point, keyed by hub key or station code
 * @param here        the GPS point or the town's centre, only to work out distances: never stored, logged or sent back;
 *                    null when a city or area was picked
 * @param town        the smaller town they start from, e.g. "Taliparamba" (with the stations of Kannur); else null
 * @param far         real road distances, where an estimate would be far too short; else null
 */
public record Origin(String label, String nearestZone, City city, String state, Station homeStation,
                     Map<String, Integer> kmToHub, boolean fromLocation, GeoPoint here, String town, Places.FarTown far) {

    /** Road km to a departure point when no figure is known (a typical city ride). */
    static final int DEFAULT_KM = 15;

    /** Leaves the GPS point out, in case an origin ever ends up in a log. */
    @Override
    public String toString() {
        return "Origin[" + label + "]";
    }

    public boolean isDelhi() {
        return city == null;
    }

    public int distanceTo(String key) {
        return kmToHub.getOrDefault(key, DEFAULT_KM);
    }
}
