package dev.vishal.triptally.catalog.model;

import java.time.Instant;
import java.time.LocalDate;

/**
 * One saved version of the catalog, as the database holds it.
 *
 * @param version   increases with every save; the highest is the live one
 * @param json      the catalog document exactly as saved
 * @param checkedOn when these prices were last checked against real ones (shown on the site)
 * @param note      what changed in this version
 */
public record StoredCatalog(long version, String json, LocalDate checkedOn, String note, Instant createdAt) {

    public CatalogVersion summary() {
        return new CatalogVersion(version, checkedOn, note, createdAt);
    }
}
