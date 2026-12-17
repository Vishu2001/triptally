package dev.vishal.triptally.fares.engine;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.fares.model.FareCheck;
import dev.vishal.triptally.planner.engine.DatePricing;

/**
 * Decides what a route usually costs from one night's fares, and whether to believe it.
 * Prices move by the hour, so one look can catch a spike. Two things keep spikes off the site:
 *
 * <ol>
 *   <li>The middle value over many departure days: a few expensive days can't move it much.</li>
 *   <li>A night that's far from recent nights is held until {@link #NIGHTS_TO_CONFIRM} nights agree.</li>
 * </ol>
 */
@Component
public class FareReview {

    static final int MIN_DAYS = 5;
    static final double SUDDEN = 0.40;
    static final int NIGHTS_TO_CONFIRM = 3;
    /** How many earlier nights to compare with. */
    public static final int NIGHTS_COMPARED = 7;

    private final DatePricing datePricing;

    public FareReview(DatePricing datePricing) {
        this.datePricing = datePricing;
    }

    /**
     * @param fares   tonight's cheapest fare per departure day
     * @param earlier usual fares found on earlier nights, newest first
     * @param current the usual fare the site uses now
     */
    public FareCheck review(String destination, Map<LocalDate, Integer> fares, List<Integer> earlier, int current, LocalDate today) {
        // A Friday in Diwali week booked late isn't the usual price: take out what DatePricing
        // would add for that day, so that adding it back for a traveller's dates doesn't count it twice.
        List<Double> usual = fares.entrySet().stream()
                .filter(e -> e.getKey().isAfter(today))
                .map(e -> e.getValue() / datePricing.flight(e.getKey(), today).value())
                .toList();
        if (usual.size() < MIN_DAYS) {
            return new FareCheck(today, destination, usual.size(), null, FareCheck.Status.TOO_FEW);
        }
        int tonight = (int) Math.round(median(usual) / 100) * 100;

        List<Integer> recent = earlier.stream().limit(NIGHTS_COMPARED).toList();
        double baseline = recent.isEmpty() ? current : median(recent);
        boolean lasted = recent.size() >= NIGHTS_TO_CONFIRM - 1
                && recent.stream().limit(NIGHTS_TO_CONFIRM - 1).allMatch(night -> close(night, tonight));
        boolean believable = close(tonight, baseline) || lasted;
        return new FareCheck(today, destination, usual.size(), tonight,
                believable ? FareCheck.Status.ACCEPTED : FareCheck.Status.HELD);
    }

    private static boolean close(double fare, double to) {
        return Math.abs(fare / to - 1) <= SUDDEN;
    }

    /** The middle value; the list must not be empty. */
    public static double median(Collection<? extends Number> values) {
        double[] sorted = values.stream().mapToDouble(Number::doubleValue).sorted().toArray();
        int mid = sorted.length / 2;
        return sorted.length % 2 == 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    }
}
