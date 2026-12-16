package dev.vishal.triptally.planner.engine;

/** Something that seats or sleeps up to {@code capacity} people for {@code cost}: a cab, a room, a scooty. */
public record SeatUnit(String label, int capacity, double cost) {
}
