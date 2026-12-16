package dev.vishal.triptally.planner.model;

import java.util.List;

/** One day of the plan. */
public record ItineraryDay(int day, String title, Type type, List<String> items) {

    public enum Type { TRAVEL, SIGHT, FREE }
}
