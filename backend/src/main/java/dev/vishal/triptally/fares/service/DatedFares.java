package dev.vishal.triptally.fares.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.stream.Stream;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import dev.vishal.triptally.fares.client.FareSource;
import dev.vishal.triptally.fares.client.FareSourceException;
import dev.vishal.triptally.fares.model.Ticket;
import dev.vishal.triptally.planner.model.Leg;

/**
 * Recent fares for a traveller's exact dates, kept in memory for an hour.
 *
 * Fetching ({@link #refresh}) and reading ({@link #on}) are separate on purpose:
 * the price engine only reads, so it never waits on the internet and stays predictable. When the
 * source is off, down or has nothing for a day, reading returns empty and the engine falls back to
 * the usual price and its date rules.
 */
@Service
public class DatedFares {

    private static final Logger log = LoggerFactory.getLogger(DatedFares.class);

    static final Duration FRESH = Duration.ofHours(1);
    static final Duration RETRY_AFTER_FAILURE = Duration.ofMinutes(1);
    /** Older than this isn't "recent" any more. */
    static final Duration USABLE = Duration.ofHours(24);

    /** A usual price moves slowly, so it doesn't need fares from this very hour. */
    static final Duration FRESH_ENOUGH = Duration.ofHours(12);
    /** Keeps a small server's memory in check: about 5 MB when full. */
    static final int MOST_KEPT = 1500;

    private record Key(String from, String to, YearMonth month, boolean directOnly) {
    }

    /**
     * A flight there and back, to look up.
     *
     * @param from      airport the trip leaves from, e.g. DEL
     * @param withStops also look for tickets with a stop
     */
    public record ReturnFlight(String from, String to, LocalDate leaving, LocalDate returning, boolean withStops) {

        private Stream<Key> keys() {
            return Stream.of(true, false).filter(directOnly -> directOnly || withStops).flatMap(directOnly -> Stream.of(
                    new Key(from, to, YearMonth.from(leaving), directOnly), new Key(to, from, YearMonth.from(returning), directOnly)));
        }
    }

    /** @param retryAt set after a failure: when to try again */
    private record Entry(Map<LocalDate, Ticket> fares, Instant fetchedAt, Instant retryAt) {
    }

    private final FareSource source;
    private final Clock clock;
    private final Map<Key, Entry> cache = new ConcurrentHashMap<>();

    @Autowired
    public DatedFares(FareSource source) {
        this(source, Clock.systemUTC());
    }

    DatedFares(FareSource source, Clock clock) {
        this.source = source;
        this.clock = clock;
    }

    /** False on a computer without the source's key: the usual prices are all there is then. */
    boolean enabled() {
        return source.enabled();
    }

    /** Fetches both directions of all these flights at once, unless they were fetched within the hour. Never throws. */
    public void refresh(Collection<ReturnFlight> flights) {
        load(flights.stream().flatMap(ReturnFlight::keys).distinct().toList(), FRESH);
    }

    /** Fetches whole months of these routes, one direction, unless that was done in the last half day. Never throws. */
    void refreshMonths(Collection<Leg.Flight> routes, List<YearMonth> months, boolean directOnly) {
        load(routes.stream().flatMap(r -> months.stream().map(m -> new Key(r.from(), r.to(), m, directOnly))).toList(), FRESH_ENOUGH);
    }

    /** The cheapest recent direct flight on this day. */
    public Optional<Ticket> on(String from, String to, LocalDate day) {
        return Optional.ofNullable(month(from, to, YearMonth.from(day), true).get(day));
    }

    /** That day's cheapest ticket, if it has one stop and a layover worth accepting. */
    public Optional<Ticket> oneStopOn(String from, String to, LocalDate day) {
        return Optional.ofNullable(month(from, to, YearMonth.from(day), false).get(day)).filter(Ticket::easyOneStop);
    }

    /** The cheapest recent ticket for each day of a month; empty when nothing recent is known. */
    Map<LocalDate, Ticket> month(String from, String to, YearMonth month, boolean directOnly) {
        Entry entry = cache.get(new Key(from, to, month, directOnly));
        return entry == null || !usable(entry) ? Map.of() : entry.fares();
    }

    private boolean usable(Entry entry) {
        return !entry.fetchedAt().plus(USABLE).isBefore(clock.instant());
    }

    private void load(List<Key> keys, Duration freshFor) {
        if (!source.enabled()) {
            return;
        }
        List<Key> needed = keys.stream().filter(key -> needed(key, freshFor)).toList();
        if (needed.isEmpty()) {
            return;
        }
        makeRoom();
        try (ExecutorService threads = Executors.newVirtualThreadPerTaskExecutor()) { // close() waits for all of them
            needed.forEach(key -> threads.submit(() -> load(key)));
        }
    }

    private boolean needed(Key key, Duration freshFor) {
        Entry known = cache.get(key);
        return known == null || !clock.instant().isBefore(known.retryAt() != null ? known.retryAt() : known.fetchedAt().plus(freshFor));
    }

    private void makeRoom() {
        if (cache.size() < MOST_KEPT) {
            return;
        }
        cache.values().removeIf(entry -> !usable(entry));
        if (cache.size() >= MOST_KEPT) {
            cache.clear(); // busier than ever: start over instead of growing
        }
    }

    private void load(Key key) {
        Instant now = clock.instant();
        try {
            cache.put(key, new Entry(source.cheapestByDay(key.from(), key.to(), key.month(), key.directOnly()), now, null));
        } catch (FareSourceException e) {
            log.warn("Using the usual price instead: {}", e.getMessage());
            // Keep what we had, and don't make every visitor wait for a source that's down.
            Entry known = cache.get(key);
            cache.put(key, new Entry(known == null ? Map.of() : known.fares(), known == null ? now : known.fetchedAt(),
                    now.plus(RETRY_AFTER_FAILURE)));
        }
    }
}
