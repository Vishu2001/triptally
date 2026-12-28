package dev.vishal.triptally.planner.dto;

import java.util.List;
import java.util.Map;

/**
 * DTO: what every sensible trip from one start costs, for "where can we go for this much?". The page picks from it for
 * any budget and any number of days, so nothing is asked again while someone moves these up and down.
 */
public record BudgetTripsResponse(String from, int people, List<Place> places) {

    /** @param goodMonths 1 to 12 */
    public record Place(String destination, String name, List<Integer> goodMonths, List<Way> ways) {
    }

    /**
     * One way of getting there, with the stays it leaves time for.
     *
     * @param about nobody looked this flight's fare up lately. The plan does, and can come to another price
     */
    public record Way(String mode, double hoursOneWay, boolean about, List<Stay> stays) {
    }

    /**
     * @param nights     in a hotel; 0 when there's one day there, between two nights on the way
     * @param days       from leaving home to being back
     * @param tight      it can be done, but much of it is spent on the way, or the place deserves more days
     * @param easierDays how many days would be better for the place, or 0
     * @param prices     for each person, by the key of the travel style
     */
    public record Stay(int nights, int days, boolean tight, int easierDays, Map<String, Integer> prices) {
    }
}
