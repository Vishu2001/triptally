package dev.vishal.triptally.fares.model;

import java.time.LocalDate;

/**
 * What one night's check found for one destination.
 *
 * @param daysSeen how many departure days had a fare
 * @param fare     the usual cheapest one-way fare, or null when too few days had one
 */
public record FareCheck(LocalDate checkedOn, String destination, int daysSeen, Integer fare, Status status) {

    public enum Status {
        /** In line with recent nights: may replace the price on the site. */
        ACCEPTED,
        /** A sudden jump: the old price stays until the jump has lasted. */
        HELD,
        /** Not enough fares to say what's usual. */
        TOO_FEW
    }
}
