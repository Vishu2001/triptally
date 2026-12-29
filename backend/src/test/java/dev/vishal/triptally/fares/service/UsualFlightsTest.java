package dev.vishal.triptally.fares.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.concurrent.CopyOnWriteArrayList;

import org.junit.jupiter.api.Test;

import dev.vishal.triptally.catalog.model.Places;
import dev.vishal.triptally.catalog.model.Places.UsualFlight;
import dev.vishal.triptally.fares.client.FareSource;
import dev.vishal.triptally.fares.model.RouteFare;
import dev.vishal.triptally.fares.model.Ticket;
import dev.vishal.triptally.planner.dto.TripDay;
import dev.vishal.triptally.planner.engine.DatePricing;
import dev.vishal.triptally.planner.engine.DistanceCalculator;
import dev.vishal.triptally.planner.engine.RealLongWeekends;
import dev.vishal.triptally.planner.model.Leg;

class UsualFlightsTest {

    private static final Map<String, Places.Airport> AIRPORTS = Map.of(
            "BOM", new Places.Airport("Mumbai Airport", 19.0896, 72.8656), "GOI", new Places.Airport("Goa Airport", 15.3808, 73.8314));
    private static final Leg.Flight MUMBAI_GOA = new Leg.Flight("BOM", "GOI");

    private final List<String> asked = new CopyOnWriteArrayList<>();
    private Ticket direct;
    private int directDays = 28;
    private Ticket any;
    private Map<String, Set<String>> directFlights = Map.of();

    private final FareSource source = new FareSource() {
        @Override
        public boolean enabled() {
            return true;
        }

        @Override
        public Map<LocalDate, Ticket> cheapestByDay(String from, String to, YearMonth month, boolean directOnly) {
            asked.add(from + "-" + to + (directOnly ? " direct" : " any"));
            Ticket ticket = directOnly ? direct : any;
            Map<LocalDate, Ticket> fares = new TreeMap<>();
            // Next month only: those days are in the future whatever day the test runs on.
            if (ticket != null && month.equals(YearMonth.from(TripDay.today()).plusMonths(1))) {
                for (int day = 1; day <= (directOnly ? directDays : 28); day++) {
                    fares.put(month.atDay(day), ticket);
                }
            }
            return fares;
        }
    };

    private UsualFlight find(Map<String, List<Integer>> saved) {
        return find(saved, List.of());
    }

    private UsualFlight find(Map<String, List<Integer>> saved, List<RouteFare> nightly) {
        UsualFlights flights = flights(saved, nightly);
        flights.refresh(List.of(MUMBAI_GOA));
        return flights.find("BOM", "GOI");
    }

    private UsualFlights flights(Map<String, List<Integer>> saved, List<RouteFare> nightly) {
        UsualFlights flights = new UsualFlights(new DatedFares(source), new DatePricing(RealLongWeekends.read()), new DistanceCalculator(),
                new Places(AIRPORTS, Map.of(), List.of(), Map.of(), Map.of(), List.of(), saved, directFlights));
        flights.useNightly(nightly);
        return flights;
    }

    @Test
    void usesRecentDirectFlightsAndDoesntAskForOthers() {
        direct = new Ticket(3500, 0, 75, 75);
        any = new Ticket(2900, 1, 120, 300);
        UsualFlight flight = find(Map.of());
        assertThat(flight.stops()).isZero();
        assertThat(flight.estimated()).isFalse();
        assertThat(flight.minutes()).isEqualTo(75);
        assertThat(flight.fare()).isBetween(2000, 3500); // without what nearness to the date adds
        assertThat(asked).hasSize(UsualFlights.MONTHS).containsOnly("BOM-GOI direct");
    }

    @Test
    void thenRecentFlightsWithAStop() {
        any = new Ticket(6000, 1, 180, 400);
        assertThat(find(Map.of())).satisfies(f -> {
            assertThat(f.stops()).isEqualTo(1);
            assertThat(f.estimated()).isFalse();
        });
    }

    /** Too few tickets when asking for direct flights only, enough when asking for all: those can still be direct. */
    @Test
    void aFlightMostlyFoundWithoutAStopIsDirect() {
        any = new Ticket(4000, 0, 80, 80);
        assertThat(find(Map.of())).satisfies(f -> {
            assertThat(f.stops()).isZero();
            assertThat(f.estimated()).isFalse();
        });
    }

    @Test
    void neverPlansOnANightAtAnAirportOrTwoStops() {
        any = new Ticket(5000, 1, 200, 1300);
        assertThat(find(Map.of()).estimated()).isTrue();
        any = new Ticket(5000, 2, 200, 500);
        assertThat(find(Map.of()).estimated()).isTrue();
    }

    @Test
    void thenTheSavedFareAndLastAnEstimate() {
        direct = new Ticket(9900, 0, 75, 75);
        directDays = 2; // too few to call it the usual price
        assertThat(find(Map.of("BOM-GOI", List.of(3600, 0, 80)))).isEqualTo(new UsualFlight(3600, 0, 80, false));
        assertThat(find(Map.of())).satisfies(f -> {
            assertThat(f.estimated()).isTrue();
            assertThat(f.fare()).isBetween(3000, 8000);
        });
    }

    @Test
    void theSavedFareOfTheWayBackIsBetterThanAnEstimate() {
        assertThat(find(Map.of("GOI-BOM", List.of(3900, 0, 70)))).isEqualTo(new UsualFlight(3900, 0, 70, false));
    }

    @Test
    void anEstimateHasAStopOnlyWhereNobodyFliesDirect() {
        assertThat(find(Map.of())).satisfies(f -> {
            assertThat(f.stops()).isEqualTo(1);
            assertThat(f.minutes()).isGreaterThan(300);
        });
        for (Map<String, Set<String>> either : List.of(Map.of("BOM", Set.of("GOI")), Map.of("GOI", Set.of("BOM")))) {
            directFlights = either;
            assertThat(find(Map.of())).satisfies(f -> {
                assertThat(f.estimated()).isTrue();
                assertThat(f.stops()).isZero();
                assertThat(f.fare()).isBetween(4000, 4800); // 425 km
                assertThat(f.minutes()).isBetween(60, 80);
            });
        }
    }

    @Test
    void aRouteLookedUpAtNightNeedsNoLookNow() {
        direct = new Ticket(9900, 0, 75, 75);
        UsualFlight found = new UsualFlight(3300, 0, 75, false);
        assertThat(find(Map.of(), List.of(new RouteFare(MUMBAI_GOA, found, TripDay.today())))).isEqualTo(found);
        // Too few tickets then means too few tickets now: the saved fare, or an estimate.
        List<RouteFare> nothing = List.of(new RouteFare(MUMBAI_GOA, null, TripDay.today().minusDays(1)));
        assertThat(find(Map.of("BOM-GOI", List.of(3600, 0, 80)), nothing).fare()).isEqualTo(3600);
        assertThat(find(Map.of(), nothing).estimated()).isTrue();
        assertThat(asked).isEmpty();
    }

    @Test
    void aFareFromTheWeekBeforeIsLookedUpAgain() {
        direct = new Ticket(3500, 0, 75, 75);
        LocalDate longAgo = TripDay.today().minusDays(UsualFlights.NIGHTLY_GOOD_FOR_DAYS);
        assertThat(find(Map.of(), List.of(new RouteFare(MUMBAI_GOA, new UsualFlight(9000, 0, 75, false), longAgo))).fare()).isLessThan(4000);
        assertThat(asked).isNotEmpty();
    }

    /** A list with this route can't promise its price: the plan looks it up first. */
    @Test
    void saysWhichFaresAPlanWouldLookUpFirst() {
        UsualFlight fare = new UsualFlight(3300, 0, 75, false);
        assertThat(flights(Map.of(), List.of()).isUnchecked(MUMBAI_GOA)).isTrue();
        assertThat(flights(Map.of(), List.of(new RouteFare(MUMBAI_GOA, fare, TripDay.today()))).isUnchecked(MUMBAI_GOA)).isFalse();
        assertThat(asked).isEmpty();
    }
}
