package dev.vishal.triptally.planner.engine;

import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

/**
 * Finds the cheapest mix of cabs / rooms / scooties that fits a group.
 *
 * Unbounded knapsack: best[i] = cheapest way to seat i people, trying every unit type as the
 * last one added. A unit may have spare seats (3 people in a 4-seat sedan is fine).
 * O(people × unit types), which is tiny here.
 *
 * Example: 5 people with sedan (4 seats, ₹2,500) and SUV (6 seats, ₹3,500) → 1 SUV (₹3,500),
 * not 2 sedans (₹5,000).
 */
@Component
public class CheapestComboCalculator {

    public Combo cheapest(int people, List<SeatUnit> units) {
        if (people < 1 || units.isEmpty()) {
            throw new IllegalArgumentException("Need at least one person and one unit type");
        }
        double[] best = new double[people + 1];
        SeatUnit[] lastPick = new SeatUnit[people + 1];
        Arrays.fill(best, Double.POSITIVE_INFINITY);
        best[0] = 0;

        for (int i = 1; i <= people; i++) {
            for (SeatUnit unit : units) {
                double cost = best[Math.max(0, i - unit.capacity())] + unit.cost();
                if (cost < best[i]) {
                    best[i] = cost;
                    lastPick[i] = unit;
                }
            }
        }

        // Walk back through the picks to describe the mix: "1 × SUV (6 seats) + 1 × Sedan (4 seats)"
        Map<String, Integer> counts = new LinkedHashMap<>();
        for (int i = people; i > 0; i = Math.max(0, i - lastPick[i].capacity())) {
            counts.merge(lastPick[i].label(), 1, Integer::sum);
        }
        String description = counts.entrySet().stream()
                .map(e -> e.getValue() + " × " + e.getKey())
                .collect(Collectors.joining(" + "));
        return new Combo((int) Math.round(best[people]), description);
    }
}
