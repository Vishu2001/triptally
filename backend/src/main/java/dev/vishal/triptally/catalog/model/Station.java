package dev.vishal.triptally.catalog.model;

/** A railway station: a city's main departure station or a destination's railhead. */
public record Station(String code, String name, double lat, double lng) {

    public GeoPoint location() {
        return new GeoPoint(lat, lng);
    }
}
