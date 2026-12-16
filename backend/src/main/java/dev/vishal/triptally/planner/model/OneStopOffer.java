package dev.vishal.triptally.planner.model;

import java.util.List;

/**
 * Flights with a stop that make the trip cheaper, for travellers with days to spare.
 *
 * @param savingPerPerson on the whole trip, food for the longer journey already taken off
 * @param chosen          true when the plan already uses them
 */
public record OneStopOffer(int savingPerPerson, boolean chosen, List<Layover> layovers) {

    /** @param direction "going" or "coming back" */
    public record Layover(String direction, int minutes) {
    }
}
