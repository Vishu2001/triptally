package dev.vishal.triptally.fares.model;

import java.time.LocalDate;

import dev.vishal.triptally.catalog.model.Places.UsualFlight;
import dev.vishal.triptally.planner.model.Leg;

/**
 * What the nightly look found on one route.
 *
 * @param usual null when there were too few tickets to go by
 */
public record RouteFare(Leg.Flight route, UsualFlight usual, LocalDate checkedOn) {
}
