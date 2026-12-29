package dev.vishal.triptally.fares.service;

import static dev.vishal.triptally.planner.engine.Money.inr;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.Places;
import dev.vishal.triptally.catalog.model.Route;
import dev.vishal.triptally.catalog.model.StoredCatalog;
import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.catalog.repository.CatalogStore;
import dev.vishal.triptally.catalog.repository.impl.LiveCatalogRepository;
import dev.vishal.triptally.catalog.validation.CatalogReader;
import dev.vishal.triptally.fares.client.FareSource;
import dev.vishal.triptally.fares.client.FareSourceException;
import dev.vishal.triptally.fares.engine.FareReview;
import dev.vishal.triptally.fares.model.FareCheck;
import dev.vishal.triptally.fares.repository.FareCheckStore;
import dev.vishal.triptally.planner.dto.TripDay;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ObjectNode;

/**
 * Keeps the usual flight fares up to date. Once a day it looks at recent fares for the coming
 * months ({@link #check}) and decides which ones to believe ({@link FareReview}). Believed fares
 * become a new catalog version, at once or after the owner approves them on the admin page
 * ({@code app.fares.auto-apply}), so a bad update can be undone like any other price change.
 */
@Service
public class FlightFareUpdater {

    private static final Logger log = LoggerFactory.getLogger(FlightFareUpdater.class);

    private static final ZoneId INDIA = ZoneId.of("Asia/Kolkata");
    static final int MONTHS_AHEAD = 3;
    /** Smaller moves aren't worth a new version. */
    static final double WORTH_CHANGING = 0.05;
    static final int NOTE_LENGTH = 200;

    /** One destination's newest check beside the fare the site uses now. */
    public record Suggestion(String destination, String name, int current, Integer found, int daysSeen, LocalDate checkedOn,
                             FareCheck.Status status, boolean ready) {
    }

    private final FareSource source;
    private final FareReview review;
    private final FareCheckStore checks;
    private final CatalogStore store;
    private final LiveCatalogRepository live;
    private final Places places;
    private final CatalogReader reader;
    private final JsonMapper json;
    private final boolean autoApply;
    private final LocalTime notBefore;
    /** The last day everything was done. Kept here so the rest of the day needs no look in the database. */
    private volatile LocalDate doneOn;

    public FlightFareUpdater(FareSource source, FareReview review, FareCheckStore checks, CatalogStore store,
                             LiveCatalogRepository live, Places places, CatalogReader reader, JsonMapper json,
                             @Value("${app.fares.auto-apply}") boolean autoApply,
                             @Value("${app.fares.not-before}") String notBefore) {
        this.source = source;
        this.review = review;
        this.checks = checks;
        this.store = store;
        this.live = live;
        this.places = places;
        this.reader = reader;
        this.json = json;
        this.autoApply = autoApply;
        this.notBefore = LocalTime.parse(notBefore);
    }

    public boolean enabled() {
        return source.enabled();
    }

    public boolean autoApply() {
        return autoApply;
    }

    /**
     * Once a day, at night or as soon after as the server is on: it asks every half hour whether
     * today's check is still to be done, so a server that slept through the night catches up.
     */
    @Scheduled(fixedDelayString = "${app.fares.look-every}", initialDelayString = "${app.fares.first-look}")
    void daily() {
        if (!source.enabled() || LocalTime.now(INDIA).isBefore(notBefore)) {
            return;
        }
        LocalDate today = TripDay.today();
        if (today.equals(doneOn)) {
            return;
        }
        boolean failed = checks.claim(today) && check(today) == 0;
        if (failed) {
            checks.release(today); // the source is down: try again in a while
        }
        if (autoApply && checks.claimApply(today)) {
            log.info("Flight fares updated for {} destinations", apply());
        }
        if (!failed) {
            doneOn = today;
        }
    }

    /** Looks at every flight route once and returns how many worked. One that fails is skipped: its price stays as it is. */
    public int check(LocalDate today) {
        int done = 0;
        for (Destination dest : live.findDestinations()) {
            Integer current = usualFare(dest);
            Places.DestinationFacts there = places.destinations().get(dest.key());
            if (current == null || there == null) {
                continue;
            }
            try {
                Map<LocalDate, Integer> fares = new TreeMap<>();
                for (int m = 0; m <= MONTHS_AHEAD; m++) {
                    // Direct only: the catalog's flight hours are for direct flights.
                    source.cheapestByDay(Places.DELHI_AIRPORT, there.airportFromDelhi(), YearMonth.from(today).plusMonths(m), true)
                            .forEach((day, ticket) -> fares.put(day, ticket.price()));
                }
                checks.save(review.review(dest.key(), fares,
                        checks.faresBefore(today, dest.key(), FareReview.NIGHTS_COMPARED), current, today));
                done++;
            } catch (FareSourceException e) {
                log.warn("Flight fares for {} not checked: {}", dest.name(), e.getMessage());
            }
        }
        log.info("Flight fares checked for {} destinations", done);
        return done;
    }

    /** The newest check for every flight route, biggest change first. */
    public List<Suggestion> suggestions() {
        LocalDate today = TripDay.today();
        List<Suggestion> list = new ArrayList<>();
        for (FareCheck check : checks.latest()) {
            Destination dest = live.findDestination(check.destination()).orElse(null);
            Integer current = dest == null ? null : usualFare(dest);
            if (current == null) {
                continue;
            }
            boolean ready = check.status() == FareCheck.Status.ACCEPTED
                    && !check.checkedOn().isBefore(today.minusDays(1))
                    && change(current, check.fare()) >= WORTH_CHANGING;
            list.add(new Suggestion(dest.key(), dest.name(), current, check.fare(), check.daysSeen(), check.checkedOn(), check.status(), ready));
        }
        list.sort(Comparator.comparing(Suggestion::ready).reversed()
                .thenComparing(s -> s.found() == null ? 0 : -change(s.current(), s.found())));
        return list;
    }

    /** Makes the believed fares live as one new catalog version. Returns how many destinations changed. */
    public int apply() {
        List<Suggestion> ready = suggestions().stream().filter(Suggestion::ready).toList();
        if (ready.isEmpty()) {
            return 0;
        }
        StoredCatalog latest = store.latest().orElseThrow();
        JsonNode catalog = json.readTree(latest.json());
        for (Suggestion s : ready) {
            for (JsonNode dest : catalog.get("destinations")) {
                if (dest.get("key").asString().equals(s.destination())) {
                    scale((ObjectNode) dest.get("routes").get(TravelMode.FLIGHT.key()).get("fares"), (double) s.found() / s.current());
                }
            }
        }
        String document = json.writeValueAsString(catalog);
        reader.read(document); // the same check as a change from the admin page
        // "Prices last checked" covers hotels, food and everything else too, so that date stays.
        live.use(store.save(document, latest.checkedOn(), note(ready)));
        return ready.size();
    }

    /** The source knows the cheapest seat. Dearer travel styles keep their distance from it. */
    private static void scale(ObjectNode fares, double ratio) {
        for (Map.Entry<String, JsonNode> fare : List.copyOf(fares.properties())) {
            if (!fare.getValue().isNull()) {
                fares.put(fare.getKey(), Math.max(100, (int) Math.round(fare.getValue().asInt() * ratio / 100) * 100));
            }
        }
    }

    private static String note(List<Suggestion> changed) {
        String note = "Flight fares: " + changed.stream()
                .map(s -> s.name() + " " + inr(s.current()) + " → " + inr(s.found())).collect(Collectors.joining(", "));
        return note.length() <= NOTE_LENGTH ? note : "Flight fares updated for " + changed.size() + " destinations";
    }

    /** The cheapest flight fare in the catalog: what the source's "cheapest" is compared with. */
    private static Integer usualFare(Destination dest) {
        return dest.route(TravelMode.FLIGHT).map(Route::lowestFare).orElse(null);
    }

    private static double change(int from, int to) {
        return Math.abs((double) to / from - 1);
    }
}
