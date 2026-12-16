package dev.vishal.triptally.planner.model;

import java.util.List;

import dev.vishal.triptally.catalog.model.TravelMode;

/**
 * Every travel option for a trip plus the planner's picks.
 *
 * @param requested the mode the traveller asked for, or null for "cheapest"
 * @param selected  the option to show first (null when nothing fits the days)
 */
public record TripPlan(
        TripQuery query,
        List<TravelOption> options,
        TravelMode requested,
        TravelMode selected,
        TravelMode cheapest,
        TravelMode fastest,
        String note,
        String tip
) {
}
