package dev.vishal.triptally.planner.engine;

import static dev.vishal.triptally.planner.engine.Money.inr;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.planner.model.Suggestion;
import dev.vishal.triptally.planner.model.TravelOption;
import dev.vishal.triptally.planner.model.TripQuery;

/**
 * "Not sure where to go?": the places that suit a trip, the best first. Those within the budget come before the others,
 * and then it's about the price. A trip with little time there counts as dearer than it is, and so do nights to spare and
 * places that few have heard of.
 */
@Component
public class Suggestions {

    static final int MOST = 8;
    /** When the budget is enough for fewer than this, the cheapest of the others fill up the list. */
    static final int FEWEST = 4;
    static final double TIGHT_COUNTS_AS = 2;
    static final double LESSER_KNOWN_COUNTS_AS = 1.3;
    static final double EACH_SPARE_NIGHT_ADDS = 0.35;

    private static final Comparator<Suggestion> BEST_FIRST = Comparator.comparingInt(Suggestion::overBudget).thenComparingDouble(Suggestions::weigh);

    private final TravelOptionCalculator calculator;

    public Suggestions(TravelOptionCalculator calculator) {
        this.calculator = calculator;
    }

    /**
     * @param trips  to one place each
     * @param only   the way they want to travel, or null for any
     * @param budget rupees for each person, or null when they haven't said
     */
    public List<Suggestion> best(List<TripQuery> trips, TravelMode only, Integer budget) {
        Map<String, Suggestion> places = new LinkedHashMap<>();
        trips.stream().flatMap(trip -> ways(trip, budget)).filter(s -> only == null || s.way().mode() == only).sorted(BEST_FIRST)
                .forEach(s -> places.putIfAbsent(s.trip().destination().key(), s));
        long withinBudget = places.values().stream().filter(s -> s.overBudget() == 0).count();
        return places.values().stream().limit(Math.clamp(withinBudget, FEWEST, MOST)).toList();
    }

    /** Every way of getting there that leaves time for the place, and has nobody driving through the night. */
    private Stream<Suggestion> ways(TripQuery trip, Integer budget) {
        return calculator.everyWay(trip).stream().filter(way -> way.available() && BudgetTrips.leavesTime(way.hoursOneWay(), trip.days())
                && !(way.mode() == TravelMode.CAB && way.overnight())).map(way -> {
            int overBudget = budget == null ? 0 : Math.max(0, way.perPerson() - budget);
            return new Suggestion(trip, way, overBudget, toKnow(trip, way, budget, overBudget));
        });
    }

    private static double weigh(Suggestion s) {
        return s.way().perPerson() * (BudgetTrips.isTight(s.way(), s.trip().days()) ? TIGHT_COUNTS_AS : 1)
                * (s.trip().destination().lesserKnown() ? LESSER_KNOWN_COUNTS_AS : 1)
                * (1 + EACH_SPARE_NIGHT_ADDS * spareNights(s.trip(), s.way()));
    }

    private static int spareNights(TripQuery trip, TravelOption way) {
        return Math.max(0, way.nights() - NightsThere.enough(trip.destination()));
    }

    /** What makes this trip less than ideal, and whether it's within the budget. */
    private static List<String> toKnow(TripQuery trip, TravelOption way, Integer budget, int overBudget) {
        List<String> toKnow = new ArrayList<>();
        int spare = spareNights(trip, way);
        if (way.nights() == 0) {
            toKnow.add("One day there, both nights on the way");
        } else if (way.easierDays() > 0) {
            toKnow.add("Tight: better with " + way.easierDays() + " days");
        } else if (BudgetTrips.isTight(way, trip.days())) {
            toKnow.add("A long way for " + trip.days() + " days");
        } else if (spare > 0) {
            toKnow.add(trip.days() - spare + " days would be enough");
        }
        if (budget != null) {
            toKnow.add(overBudget > 0 ? inr(overBudget) + " over your budget" : "Fits your budget");
        }
        return List.copyOf(toKnow);
    }
}
