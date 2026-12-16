package dev.vishal.triptally.catalog.repository.impl;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import dev.vishal.triptally.catalog.model.Catalog;
import dev.vishal.triptally.catalog.model.City;
import dev.vishal.triptally.catalog.model.ComfortTier;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.Hub;
import dev.vishal.triptally.catalog.model.Station;
import dev.vishal.triptally.catalog.model.Zone;

/**
 * One version of the catalog, indexed by key so every lookup is O(1). Never changed after it's
 * built: new prices arrive as a whole new snapshot, so a plan in progress never sees half an update.
 */
record CatalogSnapshot(
        long version,
        LocalDate checkedOn,
        Catalog catalog,
        Map<String, Zone> zones,
        Map<String, Hub> hubs,
        Map<String, ComfortTier> tiers,
        Map<String, Destination> destinations,
        Map<String, City> cities,
        Map<String, Station> stations
) {

    static CatalogSnapshot of(long version, LocalDate checkedOn, Catalog c) {
        return new CatalogSnapshot(version, checkedOn, c,
                index(c.zones(), Zone::key), index(c.hubs(), Hub::key), index(c.tiers(), ComfortTier::key),
                index(c.destinations(), Destination::key), index(c.cities(), City::key), index(c.stations(), Station::code));
    }

    private static <T> Map<String, T> index(List<T> items, Function<T, String> key) {
        // LinkedHashMap keeps the document's order, which is the order the UI shows
        return items.stream().collect(Collectors.toMap(key, Function.identity(), (a, b) -> a, LinkedHashMap::new));
    }
}
