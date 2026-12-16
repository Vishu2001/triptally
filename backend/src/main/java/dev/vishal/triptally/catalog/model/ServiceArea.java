package dev.vishal.triptally.catalog.model;

/** The region trips can start from: a circle of radiusKm around a centre point. */
public record ServiceArea(String name, double lat, double lng, double radiusKm) {

    public GeoPoint centre() {
        return new GeoPoint(lat, lng);
    }
}
