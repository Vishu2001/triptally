package dev.vishal.triptally.planner.model;

import java.util.List;

/**
 * One day of the plan.
 *
 * @param ticketsPerPerson entry tickets and activities for the places on this day, each adult's; 0 when there are none
 */
public record ItineraryDay(int day, String title, Type type, List<String> items, int ticketsPerPerson) {

    public enum Type { TRAVEL, SIGHT, FREE }
}
