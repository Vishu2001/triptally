package dev.vishal.triptally.planner.engine;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.OptionalDouble;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.model.ComfortTier;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.planner.model.Origin;
import dev.vishal.triptally.planner.model.Party;
import dev.vishal.triptally.planner.model.TravelOption;
import dev.vishal.triptally.planner.model.TripQuery;

/**
 * Where a group can go for its money: what every sensible trip to every place costs, at usual prices. Whatever the
 * budget is, and however many days they have, the answer is among these.
 */
@Component
public class BudgetTrips {

    /** Each way, for every day of the trip. With more than this, over a third of the trip is spent on the way. */
    static final double EASY_HOURS_A_DAY = 4;
    /** Each way, for every night away. With more than this, over half of it is. */
    static final double MOST_HOURS_A_NIGHT = 6;
    /** Each way: where a train, a bus or the road takes no longer, there's no need to fly. */
    static final double CLOSE_ENOUGH_BY_LAND = 8;

    public record PlaceTrips(Destination place, List<Way> ways) {
    }

    /** One way of getting there, with the stays it leaves time for: the shortest first. */
    public record Way(TravelMode mode, double hoursOneWay, List<Stay> stays) {
    }

    /**
     * @param nights     in a hotel; 0 when there's one day there, between two nights on the way
     * @param days       from leaving home to being back
     * @param easierDays how many days would be better for the place, or 0
     * @param tight      see {@link #isTight}
     * @param prices     for each person, by style: the simplest first
     */
    public record Stay(int nights, int days, int easierDays, boolean tight, Map<ComfortTier, Integer> prices) {
    }

    private final CatalogRepository catalog;
    private final TravelOptionCalculator calculator;

    public BudgetTrips(CatalogRepository catalog, TravelOptionCalculator calculator) {
        this.catalog = catalog;
        this.calculator = calculator;
    }

    /** @param today the lists have no dates: a place that's closed now isn't in them */
    public List<PlaceTrips> find(Origin origin, Party party, LocalDate today) {
        return catalog.findDestinations().stream().filter(place -> place.canBeSuggested(today, today)).map(place -> new PlaceTrips(place, ways(origin, place, party))).toList();
    }

    /** It can be done, but much of it is spent on the way, or the place deserves more days. */
    static boolean isTight(TravelOption way, int days) {
        return way.easierDays() > 0 || way.hoursOneWay() > EASY_HOURS_A_DAY * days;
    }

    /** Less than this and it's hardly a trip any more. */
    static boolean leavesTime(double hoursOneWay, int days) {
        return hoursOneWay <= Math.max(EASY_HOURS_A_DAY * days, MOST_HOURS_A_NIGHT * (days - 1));
    }

    /** At most one night on the way, and nobody drives through it. */
    private List<Way> ways(Origin origin, Destination place, Party party) {
        List<Way> ways = new ArrayList<>();
        for (TravelMode mode : List.of(TravelMode.TRAIN, TravelMode.BUS, TravelMode.CAB, TravelMode.FLIGHT)) {
            OptionalDouble hours = calculator.hoursOneWay(origin, place, mode);
            if (hours.isEmpty() || mode == TravelMode.FLIGHT && ways.stream().anyMatch(way -> way.hoursOneWay() <= CLOSE_ENOUGH_BY_LAND)) {
                continue;
            }
            int nightsOnTheWay = TravelOptionCalculator.travelNights(mode, hours.getAsDouble());
            if (nightsOnTheWay <= (mode == TravelMode.CAB ? 0 : 1)) {
                List<Stay> stays = stays(origin, place, party, mode, hours.getAsDouble(), nightsOnTheWay);
                if (!stays.isEmpty()) {
                    ways.add(new Way(mode, hours.getAsDouble(), stays));
                }
            }
        }
        return ways;
    }

    private List<Stay> stays(Origin origin, Destination place, Party party, TravelMode mode, double hours, int nightsOnTheWay) {
        List<Stay> stays = new ArrayList<>();
        for (int nights = 1 - nightsOnTheWay; nights <= NightsThere.enough(place); nights++) {
            int days = 1 + nights + 2 * nightsOnTheWay;
            if (!leavesTime(hours, days)) {
                continue;
            }
            // Without a hotel the styles hardly differ: the simplest will do.
            List<ComfortTier> styles = nights == 0 ? catalog.findTiers().subList(0, 1) : catalog.findTiers();
            Map<ComfortTier, Integer> prices = new LinkedHashMap<>();
            TravelOption any = null;
            for (ComfortTier style : styles) {
                TravelOption way = calculator.calculate(new TripQuery(origin, place, style, party, days, null), mode);
                if (way.available()) {
                    prices.put(style, way.perPerson());
                    any = way;
                }
            }
            if (any != null) {
                stays.add(new Stay(nights, days, any.easierDays(), isTight(any, days), prices));
            }
        }
        return stays;
    }
}
