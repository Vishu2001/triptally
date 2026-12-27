package dev.vishal.triptally.fares.service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import dev.vishal.triptally.catalog.model.Places;
import dev.vishal.triptally.catalog.model.Places.UsualFlight;
import dev.vishal.triptally.fares.engine.FareReview;
import dev.vishal.triptally.fares.model.Ticket;
import dev.vishal.triptally.planner.dto.TripDay;
import dev.vishal.triptally.planner.engine.DatePricing;
import dev.vishal.triptally.planner.engine.DistanceCalculator;
import dev.vishal.triptally.planner.model.Leg;

/**
 * What a flight between two airports usually costs, for routes the catalog doesn't list (all but
 * Delhi's). In this order: tickets found in the last day, the fare saved in places.json, an
 * estimate by distance.
 *
 * Like {@link DatedFares}, fetching ({@link #refresh}) and reading ({@link #find}) are separate.
 */
@Service
public class UsualFlights {

    /** This month and the next ones: further out, few people have searched yet. */
    static final int MONTHS = 3;
    /** A usual fare needs at least this many days to go by. */
    static final int MIN_DAYS = 3;
    /** Nobody plans on a ticket with a night at an airport. */
    static final int LONGEST_MINUTES = 12 * 60;
    static final double CRUISE_KMPH = 750;
    /** What the cheapest ticket with a stop usually adds. */
    static final double STOP_HOURS = 5;

    private final DatedFares fares;
    private final DatePricing datePricing;
    private final DistanceCalculator distances;
    private final Places places;

    public UsualFlights(DatedFares fares, DatePricing datePricing, DistanceCalculator distances, Places places) {
        this.fares = fares;
        this.datePricing = datePricing;
        this.distances = distances;
        this.places = places;
    }

    /** Looks for recent tickets on these routes, at most twice a day. Never throws. */
    public void refresh(Collection<Leg.Flight> routes) {
        LocalDate today = TripDay.today();
        fares.refreshMonths(routes, months(today), true);
        fares.refreshMonths(routes.stream().filter(r -> usual(r.from(), r.to(), true, today).isEmpty()).toList(), months(today), false);
    }

    public UsualFlight find(String from, String to) {
        LocalDate today = TripDay.today();
        return usual(from, to, true, today)
                .or(() -> usual(from, to, false, today))
                .or(() -> places.flight(from, to))
                .orElseGet(() -> estimate(from, to));
    }

    /** The middle fare and time over many departure days, so a few odd tickets can't move them. */
    private Optional<UsualFlight> usual(String from, String to, boolean directOnly, LocalDate today) {
        List<Double> prices = new ArrayList<>();
        List<Integer> minutes = new ArrayList<>();
        for (YearMonth month : months(today)) {
            fares.month(from, to, month, directOnly).forEach((day, ticket) -> {
                if (day.isAfter(today) && usable(ticket)) {
                    // A late or holiday booking isn't the usual price: take out what DatePricing adds back for such a day.
                    prices.add(ticket.price() / datePricing.flight(day, today).value());
                    minutes.add(ticket.totalMinutes());
                }
            });
        }
        if (prices.size() < MIN_DAYS) {
            return Optional.empty();
        }
        return Optional.of(new UsualFlight((int) Math.round(FareReview.median(prices) / 100) * 100, directOnly ? 0 : 1,
                (int) Math.round(FareReview.median(minutes)), false));
    }

    private static boolean usable(Ticket t) {
        return t.stops() <= 1 && t.totalMinutes() > 0 && t.totalMinutes() <= LONGEST_MINUTES;
    }

    /** No ticket known: one stop on the way, at the price and time that fit 147 such routes with tickets (Dec 2026; half are within 18%). */
    private UsualFlight estimate(String from, String to) {
        double km = distances.straightLineKm(places.airports().get(from).location(), places.airports().get(to).location());
        int fare = (int) Math.round((5000 + 2.5 * km) / 100) * 100;
        double hours = 2 * 0.6 + km * 1.2 / CRUISE_KMPH + STOP_HOURS;
        return new UsualFlight(fare, 1, (int) Math.round(hours * 60), true);
    }

    private static List<YearMonth> months(LocalDate today) {
        YearMonth now = YearMonth.from(today);
        List<YearMonth> months = new ArrayList<>();
        for (int i = 0; i < MONTHS; i++) {
            months.add(now.plusMonths(i));
        }
        return months;
    }
}
