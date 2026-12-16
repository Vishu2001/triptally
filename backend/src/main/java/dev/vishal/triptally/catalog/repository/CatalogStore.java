package dev.vishal.triptally.catalog.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import dev.vishal.triptally.catalog.model.CatalogVersion;
import dev.vishal.triptally.catalog.model.StoredCatalog;

/**
 * Where catalog versions are kept (Postgres today). Versions are never changed or deleted:
 * saving adds a new one, so the history stays complete and any version can be brought back.
 */
public interface CatalogStore {

    Optional<StoredCatalog> latest();

    Optional<StoredCatalog> find(long version);

    /** The newest version number, or 0 when nothing has been saved yet. Cheap: used to spot changes. */
    long latestVersion();

    StoredCatalog save(String json, LocalDate checkedOn, String note);

    /** Newest first. */
    List<CatalogVersion> versions(int limit);
}
