package dev.vishal.triptally.planner.model;

/** One line of the bill, e.g. group "Stay", label "3★ hotel", detail "1 × double room · 2 nights", amount 6000. */
public record CostLine(String group, String label, String detail, int amount) {

    public static final String GETTING_THERE = "Getting there & back";
    public static final String STAY = "Stay";
    public static final String FOOD = "Food";
    public static final String LOCAL_TRAVEL = "Local travel";
    public static final String SIGHTSEEING = "Sightseeing";
    public static final String BUFFER = "Buffer";
}
