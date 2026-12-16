package dev.vishal.triptally.planner.model;

import java.util.List;

import dev.vishal.triptally.catalog.model.Destination;

/** A destination ranked for "not sure where to go?", with its cheapest way of getting there. */
public record Suggestion(Destination destination, int score, List<String> reasons, TravelOption cheapest) {
}
