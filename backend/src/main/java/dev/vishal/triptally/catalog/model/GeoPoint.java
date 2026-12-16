package dev.vishal.triptally.catalog.model;

/** A spot on the map, in decimal degrees (WGS84, the same numbers a phone's GPS gives). */
public record GeoPoint(double lat, double lng) {
}
