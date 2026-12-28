package dev.vishal.triptally.fares.service;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.locks.LockSupport;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import dev.vishal.triptally.catalog.model.Places;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.fares.client.FareSource;
import dev.vishal.triptally.fares.client.FareSourceException;
import dev.vishal.triptally.fares.model.RouteFare;
import dev.vishal.triptally.fares.model.Ticket;
import dev.vishal.triptally.fares.repository.RouteFareStore;
import dev.vishal.triptally.planner.dto.TripDay;
import dev.vishal.triptally.planner.engine.LegFinder;
import dev.vishal.triptally.planner.engine.OriginResolver;
import dev.vishal.triptally.planner.model.Leg;

/**
 * Looks up the usual flight fares from the big cities to every place, once a night. The pages of the places show hundreds
 * of them, and the source counts how much we ask in a minute, so this goes slowly: it takes most of an hour. Plans on
 * these routes use the same fares, so a page and its plans agree. Delhi's are {@link FlightFareUpdater}'s work.
 */
@Service
public class RouteFareUpdater {

    private static final Logger log = LoggerFactory.getLogger(RouteFareUpdater.class);

    /** With this many routes unanswered, the source is down or wants a rest: the next look goes on with those that are left. */
    static final int MOST_FAILURES = 10;

    private final FareSource source;
    private final UsualFlights usualFlights;
    private final RouteFareStore store;
    private final CatalogRepository catalog;
    private final Places places;
    private final OriginResolver origins;
    private final LegFinder legs;
    private final LocalTime notBefore;
    private final Duration pause;
    private final Map<Leg.Flight, RouteFare> known;

    public RouteFareUpdater(FareSource source, UsualFlights usualFlights, RouteFareStore store, CatalogRepository catalog, Places places,
                            OriginResolver origins, LegFinder legs,
                            @Value("${app.fares.routes-not-before}") String notBefore, @Value("${app.fares.routes-pause}") Duration pause) {
        this.source = source;
        this.usualFlights = usualFlights;
        this.store = store;
        this.catalog = catalog;
        this.places = places;
        this.origins = origins;
        this.legs = legs;
        this.notBefore = LocalTime.parse(notBefore);
        this.pause = pause;
        this.known = store.all().stream().collect(Collectors.toMap(RouteFare::route, Function.identity()));
        usualFlights.useNightly(known.values());
    }

    /** Asks every half hour whether there's a route left to look up today, so a server that was off at night catches up. */
    @Scheduled(fixedDelayString = "${app.fares.look-every}", initialDelayString = "${app.fares.first-look}")
    void nightly() {
        if (!source.enabled() || LocalTime.now(TripDay.INDIA).isBefore(notBefore)) {
            return;
        }
        LocalDate today = TripDay.today();
        List<Leg.Flight> left = routes().stream().filter(r -> !known.containsKey(r) || known.get(r).checkedOn().isBefore(today)).toList();
        if (!left.isEmpty()) {
            check(left, today);
        }
    }

    /** From each big city to each place, where flying is possible at all. */
    private List<Leg.Flight> routes() {
        return places.bigCities().stream().map(origins::resolve).filter(origin -> !origin.isDelhi())
                .flatMap(origin -> catalog.findDestinations().stream().map(dest -> legs.airports(origin, dest)))
                .flatMap(Optional::stream).distinct().toList();
    }

    private void check(List<Leg.Flight> routes, LocalDate today) {
        List<RouteFare> found = new ArrayList<>();
        int failures = 0;
        for (Leg.Flight route : routes) {
            try {
                found.add(new RouteFare(route, usualFlights.usual(route, today, this::ask).orElse(null), today));
            } catch (FareSourceException e) {
                log.warn("Main route skipped: {}", e.getMessage());
                if (++failures == MOST_FAILURES) {
                    break;
                }
            }
        }
        found.forEach(fare -> known.put(fare.route(), fare));
        usualFlights.useNightly(known.values());
        log.info("Flight fares checked on {} of {} main routes", found.size(), routes.size());
        // Once, at the end: the database is asleep at night, and a write for each route would keep it up for an hour.
        store.save(found);
    }

    private Map<LocalDate, Ticket> ask(String from, String to, YearMonth month, boolean directOnly) {
        LockSupport.parkNanos(pause.toNanos());
        return source.cheapestByDay(from, to, month, directOnly);
    }
}
