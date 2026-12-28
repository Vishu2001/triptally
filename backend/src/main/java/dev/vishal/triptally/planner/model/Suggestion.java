package dev.vishal.triptally.planner.model;

import java.util.List;

import dev.vishal.triptally.catalog.model.TravelMode;

/**
 * A place for "not sure where to go?", and the way of getting there that suits the trip best.
 *
 * @param overBudget rupees for each person; 0 when it fits, or when there's no budget
 * @param toKnow     a few words each; empty when it's a good trip in every way
 */
public record Suggestion(TripQuery trip, TravelOption way, int overBudget, List<String> toKnow) {

    public boolean byAir() {
        return way.mode() == TravelMode.FLIGHT;
    }
}
