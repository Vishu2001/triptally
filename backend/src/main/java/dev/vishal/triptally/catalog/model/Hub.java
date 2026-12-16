package dev.vishal.triptally.catalog.model;

/** A departure point in Delhi (railway station, bus terminal or airport) and where it is. */
public record Hub(String key, String name, double lat, double lng) {

    public GeoPoint location() {
        return new GeoPoint(lat, lng);
    }
}
