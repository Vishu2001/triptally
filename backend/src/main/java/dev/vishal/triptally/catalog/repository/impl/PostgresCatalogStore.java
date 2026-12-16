package dev.vishal.triptally.catalog.repository.impl;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.boot.sql.init.dependency.DependsOnDatabaseInitialization;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import dev.vishal.triptally.catalog.model.CatalogVersion;
import dev.vishal.triptally.catalog.model.StoredCatalog;
import dev.vishal.triptally.catalog.repository.CatalogStore;

/**
 * Catalog versions in the {@code catalog_version} table (created by Flyway: db/migration).
 * Plain SQL through {@link JdbcClient}: one table, a handful of queries, no ORM needed.
 */
@Repository
@DependsOnDatabaseInitialization // Flyway creates the table before this runs its first query
public class PostgresCatalogStore implements CatalogStore {

    private static final String COLUMNS = "id, data::text as data, checked_on, note, created_at";

    private final JdbcClient jdbc;

    public PostgresCatalogStore(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public Optional<StoredCatalog> latest() {
        return jdbc.sql("select " + COLUMNS + " from catalog_version order by id desc limit 1")
                .query(PostgresCatalogStore::stored)
                .optional();
    }

    @Override
    public Optional<StoredCatalog> find(long version) {
        return jdbc.sql("select " + COLUMNS + " from catalog_version where id = :id")
                .param("id", version)
                .query(PostgresCatalogStore::stored)
                .optional();
    }

    @Override
    public long latestVersion() {
        return jdbc.sql("select coalesce(max(id), 0) from catalog_version").query(Long.class).single();
    }

    @Override
    public StoredCatalog save(String json, LocalDate checkedOn, String note) {
        return jdbc.sql("insert into catalog_version (data, checked_on, note) values (cast(:data as jsonb), :checkedOn, :note)"
                        + " returning " + COLUMNS)
                .param("data", json)
                .param("checkedOn", checkedOn)
                .param("note", note)
                .query(PostgresCatalogStore::stored)
                .single();
    }

    @Override
    public List<CatalogVersion> versions(int limit) {
        return jdbc.sql("select id, checked_on, note, created_at from catalog_version order by id desc limit :limit")
                .param("limit", limit)
                .query((rs, i) -> new CatalogVersion(rs.getLong("id"), rs.getObject("checked_on", LocalDate.class),
                        rs.getString("note"), rs.getObject("created_at", OffsetDateTime.class).toInstant()))
                .list();
    }

    private static StoredCatalog stored(ResultSet rs, int row) throws SQLException {
        return new StoredCatalog(rs.getLong("id"), rs.getString("data"), rs.getObject("checked_on", LocalDate.class),
                rs.getString("note"), rs.getObject("created_at", OffsetDateTime.class).toInstant());
    }
}
