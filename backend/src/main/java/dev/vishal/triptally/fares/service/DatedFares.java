package dev.vishal.triptally.fares.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import dev.vishal.triptally.fares.client.FareSource;
import dev.vishal.triptally.fares.client.FareSourceException;
import dev.vishal.triptally.fares.model.Airports;
import dev.vishal.triptally.fares.model.Ticket;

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

    public enum Direction { GOING, BACK }

    private record Key(String from, String to, YearMonth month, boolean directOnly) {

        static Key of(Direction direction, String airport, LocalDate day, boolean directOnly) {
            return direction == Direction.GOING
                    ? new Key(Airports.DELHI, airport, YearMonth.from(day), directOnly)
                    : new Key(airport, Airports.DELHI, YearMonth.from(day), directOnly);
        }
    }

    private record Entry(Map<LocalDate, Ticket> fares, Instant fetchedAt, Instant refreshAfter) {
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

    /**
     * Fetches both directions at once, unless they were fetched within the hour. Never throws.
     *
     * @param withStops also look for cheaper tickets with a stop
     */
    public void refresh(String destination, LocalDate leaving, LocalDate returning, boolean withStops) {
        String airport = Airports.of(destination).orElse(null);
        if (airport == null || !source.enabled()) {
            return;
        }
        List<Key> keys = new ArrayList<>(List.of(
                Key.of(Direction.GOING, airport, leaving, true), Key.of(Direction.BACK, airport, returning, true)));
        if (withStops) {
            keys.add(Key.of(Direction.GOING, airport, leaving, false));
            keys.add(Key.of(Direction.BACK, airport, returning, false));
        }
        try (ExecutorService threads = Executors.newVirtualThreadPerTaskExecutor()) { // close() waits for all of them
            keys.forEach(key -> threads.submit(() -> load(key)));
        }
    }

    /** The cheapest recent direct flight on this day. */
    public Optional<Ticket> on(String destination, Direction direction, LocalDate day) {
        return read(destination, direction, day, true);
    }

    /** That day's cheapest ticket, if it has one stop and a layover worth accepting. */
    public Optional<Ticket> oneStopOn(String destination, Direction direction, LocalDate day) {
        return read(destination, direction, day, false).filter(Ticket::easyOneStop);
    }

    private Optional<Ticket> read(String destination, Direction direction, LocalDate day, boolean directOnly) {
        return Airports.of(destination)
                .map(airport -> cache.get(Key.of(direction, airport, day, directOnly)))
                .filter(entry -> !entry.fetchedAt().plus(USABLE).isBefore(clock.instant()))
                .map(entry -> entry.fares().get(day));
    }

    private void load(Key key) {
        Instant now = clock.instant();
        Entry known = cache.get(key);
        if (known != null && now.isBefore(known.refreshAfter())) {
            return;
        }
        try {
            cache.put(key, new Entry(source.cheapestByDay(key.from(), key.to(), key.month(), key.directOnly()), now, now.plus(FRESH)));
        } catch (FareSourceException e) {
            log.warn("Using the usual price instead: {}", e.getMessage());
            // Keep what we had, and don't make every visitor wait for a source that's down.
            cache.put(key, new Entry(known == null ? Map.of() : known.fares(), known == null ? now : known.fetchedAt(),
                    now.plus(RETRY_AFTER_FAILURE)));
        }
    }
}
