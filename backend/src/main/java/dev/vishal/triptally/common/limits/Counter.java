package dev.vishal.triptally.common.limits;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Counts per visitor, starting again from zero every window. Kept in memory: right for one server.
 * With several, each would count on its own, and this would move to something shared like Redis.
 */
public class Counter {

    private final long windowNanos;
    private final Map<String, Integer> counts = new ConcurrentHashMap<>();
    private long windowStart = System.nanoTime();

    public Counter(Duration window) {
        this.windowNanos = window.toNanos();
    }

    /** Adds one and returns the count so far. */
    public int add(String visitor) {
        startAgainIfOver();
        return counts.merge(visitor, 1, Integer::sum);
    }

    public int of(String visitor) {
        startAgainIfOver();
        return counts.getOrDefault(visitor, 0);
    }

    private synchronized void startAgainIfOver() {
        long now = System.nanoTime();
        if (now - windowStart >= windowNanos) {
            counts.clear(); // also what keeps the map small
            windowStart = now;
        }
    }
}
