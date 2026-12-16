package dev.vishal.triptally.catalog.model;

/**
 * A city outside Delhi NCR that trips can start from (trains only, for now).
 *
 * @param code    short code for the boarding pass (its airport code, e.g. BOM)
 * @param station code of its main long-distance railway station
 */
public record City(String key, String name, String code, String station) {
}
