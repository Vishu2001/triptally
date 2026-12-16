package dev.vishal.triptally.planner.engine;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.model.GeoPoint;

/**
 * Distances between two GPS points, with no maps API (free, offline, instant).
 *
 * Haversine gives the straight-line ("as the crow flies") distance on a sphere. Roads
 * bend, so road distance ≈ straight line × {@link #ROAD_FACTOR}: about 1.3 inside a city.
 */
@Component
public class DistanceCalculator {

    static final double EARTH_RADIUS_KM = 6371.0;
    static final double ROAD_FACTOR = 1.3;
    /** Railway lines are straighter than city roads over long distances (Delhi → Mumbai: 1,150 km straight, ~1,385 km by rail). */
    static final double RAIL_FACTOR = 1.25;

    /** Straight-line distance in km. */
    public double straightLineKm(GeoPoint a, GeoPoint b) {
        double dLat = Math.toRadians(b.lat() - a.lat());
        double dLng = Math.toRadians(b.lng() - a.lng());
        double h = Math.pow(Math.sin(dLat / 2), 2)
                + Math.cos(Math.toRadians(a.lat())) * Math.cos(Math.toRadians(b.lat())) * Math.pow(Math.sin(dLng / 2), 2);
        return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
    }

    /** Estimated road distance in whole km (at least 1, so a cab fare is never zero). */
    public int roadKm(GeoPoint a, GeoPoint b) {
        return Math.max(1, (int) Math.round(straightLineKm(a, b) * ROAD_FACTOR));
    }

    /** Estimated rail distance in whole km, for station pairs without a known figure. */
    public int railKm(GeoPoint a, GeoPoint b) {
        return (int) Math.round(straightLineKm(a, b) * RAIL_FACTOR);
    }
}
