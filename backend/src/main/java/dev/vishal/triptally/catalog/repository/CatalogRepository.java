package dev.vishal.triptally.catalog.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import dev.vishal.triptally.catalog.model.City;
import dev.vishal.triptally.catalog.model.ComfortTier;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.Hub;
import dev.vishal.triptally.catalog.model.ServiceArea;
import dev.vishal.triptally.catalog.model.Station;
import dev.vishal.triptally.catalog.model.TrainFareTable;
import dev.vishal.triptally.catalog.model.Vehicles;
import dev.vishal.triptally.catalog.model.Zone;

/**
 * Repository contract for the reference data the planner needs.
 *
 * Services depend on this interface, not on where the data lives: today the newest version
 * in Postgres, held in memory ({@code LiveCatalogRepository}).
 */
public interface CatalogRepository {

    List<Zone> findZones();

    Optional<Zone> findZone(String key);

    List<Hub> findHubs();

    Optional<Hub> findHub(String key);

    List<ComfortTier> findTiers();

    Optional<ComfortTier> findTier(String key);

    List<Destination> findDestinations();

    Optional<Destination> findDestination(String key);

    List<String> findVibes();

    Vehicles vehicles();

    int metroFarePerPerson();

    ServiceArea serviceArea();

    /** Cities outside Delhi NCR that trips can start from. */
    List<City> findCities();

    Optional<City> findCity(String key);

    Optional<Station> findStation(String code);

    TrainFareTable trainFares();

    /** When these prices were last checked against real ones. */
    LocalDate pricesCheckedOn();
}
