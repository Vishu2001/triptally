package dev.vishal.triptally.catalog;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.core.io.ClassPathResource;

import dev.vishal.triptally.catalog.model.CatalogVersion;
import dev.vishal.triptally.catalog.model.StoredCatalog;
import dev.vishal.triptally.catalog.repository.CatalogStore;
import dev.vishal.triptally.catalog.repository.impl.LiveCatalogRepository;
import dev.vishal.triptally.catalog.validation.CatalogReader;
import tools.jackson.databind.json.JsonMapper;

/** A CatalogStore in a list, for unit tests that need the real catalog without a database. */
public class InMemoryCatalogStore implements CatalogStore {

    private final List<StoredCatalog> versions = new ArrayList<>();

    /** The live repository over catalog.json, as the app sees it on first start. */
    public static LiveCatalogRepository liveCatalog() {
        return new LiveCatalogRepository(new InMemoryCatalogStore(), new CatalogReader(JsonMapper.builder().build()),
                new ClassPathResource("catalog/catalog.json"), "2026-12-14");
    }

    @Override
    public Optional<StoredCatalog> latest() {
        return versions.isEmpty() ? Optional.empty() : Optional.of(versions.getLast());
    }

    @Override
    public Optional<StoredCatalog> find(long version) {
        return versions.stream().filter(v -> v.version() == version).findFirst();
    }

    @Override
    public long latestVersion() {
        return versions.size();
    }

    @Override
    public StoredCatalog save(String json, LocalDate checkedOn, String note) {
        StoredCatalog saved = new StoredCatalog(versions.size() + 1L, json, checkedOn, note, Instant.now());
        versions.add(saved);
        return saved;
    }

    @Override
    public List<CatalogVersion> versions(int limit) {
        return versions.reversed().stream().limit(limit).map(StoredCatalog::summary).toList();
    }
}
