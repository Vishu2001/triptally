package dev.vishal.triptally.planner.model;

import java.time.LocalDate;

/**
 * When the trip happens, if the traveller said so.
 *
 * @param start the day they leave home
 * @param today the day the plan is made: how far ahead they book changes flight fares
 */
public record TripDates(LocalDate start, LocalDate today) {
}
