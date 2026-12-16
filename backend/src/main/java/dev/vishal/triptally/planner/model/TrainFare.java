package dev.vishal.triptally.planner.model;

/**
 * One train ticket's fare, split the way Indian Railways builds it:
 * base fare (by distance) + reservation fee + superfast charge + GST, rounded up to ₹5.
 *
 * @param km the distance charged (never below the class's minimum chargeable distance)
 */
public record TrainFare(String classLabel, int km, int baseFare, int reservation, int superfast, int gst, int total) {
}
