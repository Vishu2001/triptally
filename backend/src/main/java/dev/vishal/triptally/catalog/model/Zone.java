package dev.vishal.triptally.catalog.model;

import java.util.Map;

/**
 * An area of Delhi NCR a trip can start from: its rough centre, and the hand-checked
 * road distance (km) from there to each hub.
 */
public record Zone(String key, String label, double lat, double lng, Map<String, Integer> distanceKm) {

    public GeoPoint centre() {
        return new GeoPoint(lat, lng);
    }
}
