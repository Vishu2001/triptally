package dev.vishal.triptally.fares.service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import dev.vishal.triptally.catalog.model.Places;
import dev.vishal.triptally.catalog.model.Places.UsualFlight;
import dev.vishal.triptally.fares.engine.FareReview;
import dev.vishal.triptally.fares.model.RouteFare;
import dev.vishal.triptally.fares.model.Ticket;
import dev.vishal.triptally.planner.dto.TripDay;
import dev.vishal.triptally.planner.engine.DatePricing;
import dev.vishal.triptally.planner.engine.DistanceCalculator;
import dev.vishal.triptally.planner.model.Leg;

/**
 * What a flight between two airports usually costs, for routes the catalog doesn't list (all but
 * Delhi's). In this order: tickets found in the last day, the fare saved in places.json, an
 * estimate by distance. The main routes had their tickets looked up at night ({@link RouteFareUpdater}).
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
    /** When the nightly look hasn't managed a route for this long, its fare is looked up like any other. */
    static final int NIGHTLY_GOOD_FOR_DAYS = 7;

    /** Where the cheapest tickets of a month come from: {@link DatedFares}, or the source itself. */
    interface Tickets {
        Map<LocalDate, Ticket> of(String from, String to, YearMonth month, boolean directOnly);
    }

    private final DatedFares fares;
    private final DatePricing datePricing;
    private final DistanceCalculator distances;
    private final Places places;
    private volatile Map<Leg.Flight, RouteFare> nightly = Map.of();

    public UsualFlights(DatedFares fares, DatePricing datePricing, DistanceCalculator distances, Places places) {
        this.fares = fares;
        this.datePricing = datePricing;
        this.distances = distances;
        this.places = places;
    }

    /** Looks for recent tickets on these routes, at most twice a day. Never throws. */
    public void refresh(Collection<Leg.Flight> routes) {
        LocalDate today = TripDay.today();
        List<Leg.Flight> others = routes.stream().filter(r -> nightly(r, today).isEmpty()).toList();
        fares.refreshMonths(others, months(today), true);
        fares.refreshMonths(others.stream().filter(r -> usual(r, true, today, fares::month).isEmpty()).toList(), months(today), false);
    }

    public UsualFlight find(String from, String to) {
        LocalDate today = TripDay.today();
        Leg.Flight route = new Leg.Flight(from, to);
        Optional<RouteFare> checked = nightly(route, today);
        return (checked.isPresent() ? checked.map(RouteFare::usual) : usual(route, today, fares::month))
                .or(() -> places.flight(from, to))
                .orElseGet(() -> estimate(from, to));
    }

    /** Whether {@link #refresh} would look this route up first: until then, {@link #find} may know only an older fare. */
    public boolean isUnchecked(Leg.Flight route) {
        return fares.enabled() && nightly(route, TripDay.today()).isEmpty();
    }

    /** From here on the main routes have these fares, and nobody waits while they're looked up. */
    void useNightly(Collection<RouteFare> fares) {
        nightly = fares.stream().collect(Collectors.toUnmodifiableMap(RouteFare::route, f -> f));
    }

    /** The day the main routes were last looked up, or null. */
    public LocalDate checkedOn() {
        return nightly.values().stream().map(RouteFare::checkedOn).max(Comparator.naturalOrder()).orElse(null);
    }

    private Optional<RouteFare> nightly(Leg.Flight route, LocalDate today) {
        return Optional.ofNullable(nightly.get(route)).filter(f -> f.checkedOn().isAfter(today.minusDays(NIGHTLY_GOOD_FOR_DAYS)));
    }

    /** Empty when there are too few tickets to go by. */
    Optional<UsualFlight> usual(Leg.Flight route, LocalDate today, Tickets tickets) {
        return usual(route, true, today, tickets).or(() -> usual(route, false, today, tickets));
    }

    /** The middle fare and time over many departure days, so a few odd tickets can't move them. */
    private Optional<UsualFlight> usual(Leg.Flight route, boolean directOnly, LocalDate today, Tickets tickets) {
        List<Double> prices = new ArrayList<>();
        List<Integer> stops = new ArrayList<>();
        List<Integer> minutes = new ArrayList<>();
        for (YearMonth month : months(today)) {
            tickets.of(route.from(), route.to(), month, directOnly).forEach((day, ticket) -> {
                if (day.isAfter(today) && usable(ticket)) {
                    // A late or holiday booking isn't the usual price: take out what DatePricing adds back for such a day.
                    prices.add(ticket.price() / datePricing.flight(day, today).value());
                    stops.add(ticket.stops());
                    minutes.add(ticket.totalMinutes());
                }
            });
        }
        if (prices.size() < MIN_DAYS) {
            return Optional.empty();
        }
        return Optional.of(new UsualFlight(toHundreds(FareReview.median(prices)), (int) Math.round(FareReview.median(stops)),
                (int) Math.round(FareReview.median(minutes)), false));
    }

    private static boolean usable(Ticket t) {
        return t.stops() <= 1 && t.totalMinutes() > 0 && t.totalMinutes() <= LONGEST_MINUTES;
    }

    /**
     * No ticket known: the price and time that fit the saved routes, 343 with a direct flight and 522 without
     * (Dec 2026; half are within 19%).
     */
    private UsualFlight estimate(String from, String to) {
        double km = distances.straightLineKm(places.airports().get(from).location(), places.airports().get(to).location());
        if (places.fliesDirect(from, to)) {
            return new UsualFlight(toHundreds(2600 + 4 * km), 0, toMinutes(0.6 + km / CRUISE_KMPH), true);
        }
        return new UsualFlight(toHundreds(5000 + 2.5 * km), 1, toMinutes(2 * 0.6 + km * 1.2 / CRUISE_KMPH + STOP_HOURS), true);
    }

    private static int toHundreds(double fare) {
        return (int) Math.round(fare / 100) * 100;
    }

    private static int toMinutes(double hours) {
        return (int) Math.round(hours * 60);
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
