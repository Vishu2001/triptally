package dev.vishal.triptally.catalog.model;

import java.util.List;

/** One day's worth of sightseeing, with the entry/activity fees per person. */
public record SightDay(String title, List<String> items, int feePerPerson) {
}
