package dev.vishal.triptally.planner.engine;

/** The cheapest mix of units for a group, e.g. cost 3500, description "1 × SUV (6 seats)". */
public record Combo(int cost, String description) {
}
