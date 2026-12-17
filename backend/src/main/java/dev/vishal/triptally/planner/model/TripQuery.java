package dev.vishal.triptally.planner.model;

import dev.vishal.triptally.catalog.model.ComfortTier;
import dev.vishal.triptally.catalog.model.Destination;

/**
 * A validated trip request, with the catalog entries already looked up, plus the traveller's own edits to the days.
 *
 * @param party   who's going: adults and children pay differently
 * @param oneStop use flights with a stop where they're cheaper
 * @param dates when the trip happens, or null when the traveller hasn't picked dates: usual prices apply
 */
public record TripQuery(Origin origin, Destination destination, ComfortTier tier, Party party, int days, TripDates dates, PlanEdits edits,
                        boolean oneStop) {

    public TripQuery(Origin origin, Destination destination, ComfortTier tier, Party party, int days, TripDates dates) {
        this(origin, destination, tier, party, days, dates, PlanEdits.NONE, false);
    }

    public int people() {
        return party.people();
    }

    public TripQuery withOneMoreAdult() {
        return new TripQuery(origin, destination, tier, party.withOneMoreAdult(), days, dates, edits, oneStop);
    }

    public TripQuery withOneStop(boolean use) {
        return new TripQuery(origin, destination, tier, party, days, dates, edits, use);
    }

    public TripQuery withDestination(Destination other) {
        // Edits belong to one destination's places, so another destination starts clean.
        return new TripQuery(origin, other, tier, party, days, dates);
    }
}
