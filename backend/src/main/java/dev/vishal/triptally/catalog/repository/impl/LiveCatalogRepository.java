package dev.vishal.triptally.catalog.repository.impl;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Repository;

import dev.vishal.triptally.catalog.model.City;
import dev.vishal.triptally.catalog.model.ComfortTier;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.Hub;
import dev.vishal.triptally.catalog.model.ServiceArea;
import dev.vishal.triptally.catalog.model.Station;
import dev.vishal.triptally.catalog.model.StoredCatalog;
import dev.vishal.triptally.catalog.model.TrainFareTable;
import dev.vishal.triptally.catalog.model.Vehicles;
import dev.vishal.triptally.catalog.model.Zone;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.catalog.repository.CatalogStore;
import dev.vishal.triptally.catalog.validation.CatalogReader;

/**
 * The catalog the planner uses: the newest version in the database, held in memory so a plan
 * never waits on a query.
 *
 * <ul>
 *   <li>First start on an empty database: saves catalog.json as version 1.</li>
 *   <li>catalog.json has places the database doesn't: adds them as a new version. Prices in the database stay.</li>
 *   <li>Prices saved from the admin page: {@link #use} swaps them in at once.</li>
 *   <li>Prices changed by another server or straight in the database: picked up within
 *       {@code app.catalog.refresh-every} (a cheap "is there a newer version?" check).</li>
 * </ul>
 */
@Repository
public class LiveCatalogRepository implements CatalogRepository {

    private static final Logger log = LoggerFactory.getLogger(LiveCatalogRepository.class);

    private final CatalogStore store;
    private final CatalogReader reader;
    private volatile CatalogSnapshot current;

    public LiveCatalogRepository(CatalogStore store, CatalogReader reader,
                                 @Value("${app.catalog.seed}") Resource seed,
                                 @Value("${app.catalog.seed-checked-on}") String seedCheckedOn) {
        this.store = store;
        this.reader = reader;
        String file = read(seed);
        use(store.latest().map(saved -> withNewEntries(saved, file)).orElseGet(() -> {
            reader.read(file); // refuse to seed a broken file
            log.info("Empty database: saving {} as the first catalog version", seed.getFilename());
            return store.save(file, LocalDate.parse(seedCheckedOn), "First version, from " + seed.getFilename());
        }));
    }

    private static String read(Resource seed) {
        try (InputStream in = seed.getInputStream()) {
            return new String(in.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException("Could not read the starting catalog from " + seed, e);
        }
    }

    private StoredCatalog withNewEntries(StoredCatalog saved, String file) {
        return CatalogAdditions.find(saved.json(), file).map(additions -> {
            reader.read(additions.document()); // refuse to save a broken one
            log.info("Adding to the catalog. {}", additions.note());
            return store.save(additions.document(), saved.checkedOn(), additions.note());
        }).orElse(saved);
    }

    /** Makes this version the live one. */
    public void use(StoredCatalog stored) {
        current = CatalogSnapshot.of(stored.version(), stored.checkedOn(), reader.read(stored.json()));
        log.info("Catalog version {} live (prices checked {}): {} destinations, {} tiers",
                stored.version(), stored.checkedOn(), current.destinations().size(), current.tiers().size());
    }

    @Scheduled(fixedDelayString = "${app.catalog.refresh-every}", initialDelayString = "${app.catalog.refresh-every}")
    void refreshIfChanged() {
        try {
            long newest = store.latestVersion();
            if (newest != current.version()) {
                store.find(newest).ifPresent(this::use);
            }
        } catch (RuntimeException e) {
            // Database down or a bad row: keep serving the version we have.
            log.warn("Couldn't check for new catalog prices: {}", e.getMessage());
        }
    }

    public long version() {
        return current.version();
    }

    @Override
    public LocalDate pricesCheckedOn() {
        return current.checkedOn();
    }

    @Override
    public List<Zone> findZones() {
        return List.copyOf(current.zones().values());
    }

    @Override
    public Optional<Zone> findZone(String key) {
        return Optional.ofNullable(current.zones().get(key));
    }

    @Override
    public List<Hub> findHubs() {
        return List.copyOf(current.hubs().values());
    }

    @Override
    public Optional<Hub> findHub(String key) {
        return Optional.ofNullable(current.hubs().get(key));
    }

    @Override
    public List<ComfortTier> findTiers() {
        return List.copyOf(current.tiers().values());
    }

    @Override
    public Optional<ComfortTier> findTier(String key) {
        return Optional.ofNullable(current.tiers().get(key));
    }

    @Override
    public List<Destination> findDestinations() {
        return List.copyOf(current.destinations().values());
    }

    @Override
    public Optional<Destination> findDestination(String key) {
        return Optional.ofNullable(current.destinations().get(key));
    }

    @Override
    public List<String> findVibes() {
        return current.catalog().vibes();
    }

    @Override
    public Vehicles vehicles() {
        return current.catalog().vehicles();
    }

    @Override
    public int metroFarePerPerson() {
        return current.catalog().metroFarePerPerson();
    }

    @Override
    public ServiceArea serviceArea() {
        return current.catalog().serviceArea();
    }

    @Override
    public List<City> findCities() {
        return List.copyOf(current.cities().values());
    }

    @Override
    public Optional<City> findCity(String key) {
        return Optional.ofNullable(current.cities().get(key));
    }

    @Override
    public Optional<Station> findStation(String code) {
        return Optional.ofNullable(current.stations().get(code));
    }

    @Override
    public TrainFareTable trainFares() {
        return current.catalog().trainFares();
    }
}
