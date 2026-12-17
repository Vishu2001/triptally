package dev.vishal.triptally.catalog.mapper;

import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicBoolean;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.dto.CatalogResponse.CityOption;
import dev.vishal.triptally.catalog.model.City;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.planner.engine.LegFinder;

/**
 * The ways to get to every destination from every city. With hundreds of cities that's thousands of
 * routes to look at, and every visit asks for them: they're worked out once, and again when the
 * catalog changes or the answer gets old (new flight fares can open or close a way).
 */
@Component
class CityModes {

    static final Duration FRESH = Duration.ofMinutes(30);

    private record Known(List<City> cities, List<Destination> destinations, List<CityOption> options, Instant at) {
    }

    private final LegFinder legs;
    private final CatalogRepository catalog;
    private final AtomicBoolean refreshing = new AtomicBoolean();
    private volatile Known known;

    CityModes(LegFinder legs, CatalogRepository catalog) {
        this.legs = legs;
        this.catalog = catalog;
    }

    /** So the first visitor after a restart doesn't wait for it. */
    @EventListener(ApplicationReadyEvent.class)
    void prepare() {
        refresh(catalog.findCities(), catalog.findDestinations());
    }

    List<CityOption> of(List<City> cities, List<Destination> destinations) {
        Known now = known;
        if (now == null || !now.cities().equals(cities) || !now.destinations().equals(destinations)) {
            return work(cities, destinations);
        }
        if (now.at().plus(FRESH).isBefore(Instant.now())) {
            refresh(cities, destinations); // this visitor still gets the old answer: nobody waits
        }
        return now.options();
    }

    private void refresh(List<City> cities, List<Destination> destinations) {
        if (refreshing.compareAndSet(false, true)) {
            Thread.startVirtualThread(() -> {
                try {
                    work(cities, destinations);
                } finally {
                    refreshing.set(false);
                }
            });
        }
    }

    private synchronized List<CityOption> work(List<City> cities, List<Destination> destinations) {
        List<CityOption> options = cities.stream()
                .map(c -> new CityOption(c.key(), c.name(), from(c, destinations))).toList();
        known = new Known(cities, destinations, options, Instant.now());
        return options;
    }

    /** Places that can be reached by every way are left out, to keep the answer small. */
    private Map<String, List<String>> from(City city, List<Destination> destinations) {
        Map<String, List<String>> modes = new LinkedHashMap<>();
        for (Destination d : destinations) {
            List<TravelMode> ways = legs.modes(city, d);
            if (ways.size() < TravelMode.values().length) {
                modes.put(d.key(), ways.stream().map(TravelMode::key).toList());
            }
        }
        return modes;
    }
}
