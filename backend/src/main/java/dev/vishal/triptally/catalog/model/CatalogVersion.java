package dev.vishal.triptally.catalog.model;

import java.time.Instant;
import java.time.LocalDate;

/** A line in the price history: which version, when its prices were checked, and what changed. */
public record CatalogVersion(long version, LocalDate checkedOn, String note, Instant createdAt) {
}
