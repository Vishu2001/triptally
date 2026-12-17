package dev.vishal.triptally.catalog.model;

/**
 * A city outside Delhi NCR that trips can start from. Distances and airports are in {@link Places}.
 *
 * @param code    short code for the boarding pass (its airport code, e.g. BOM)
 * @param station code of its main long-distance railway station, not always in the city itself; null when trains don't go near it
 */
public record City(String key, String name, String code, String station) {
}
