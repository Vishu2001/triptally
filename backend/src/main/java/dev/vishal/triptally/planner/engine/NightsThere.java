package dev.vishal.triptally.planner.engine;

import java.util.Comparator;
import java.util.Optional;
import java.util.OptionalDouble;
import java.util.stream.Stream;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.model.ComfortTier;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.planner.model.Origin;
import dev.vishal.triptally.planner.model.Party;
import dev.vishal.triptally.planner.model.TravelOption;
import dev.vishal.triptally.planner.model.TripQuery;

/**
 * Prices a trip by the nights at the place, not by its days in all: those depend on the way there. It's how people think
 * of a trip ("three nights in Jaipur"), and it makes the prices from two cities, or by train and by air, comparable.
 */
@Component
public class NightsThere {

    /** A trip by one way of travelling, at usual prices. */
    public record Trip(TripQuery query, TravelOption way) {

        public int perPerson() {
            return way.perPerson();
        }
    }

    private final TravelOptionCalculator calculator;

    public NightsThere(TravelOptionCalculator calculator) {
        this.calculator = calculator;
    }

    /** Enough to see most of the place, without days to fill. */
    public static int enough(Destination dest) {
        return Math.min(dest.sights().size(), dest.idealDays());
    }

    /** The cheapest by train, bus or road with at most one night on the way, and nobody drives through that night. */
    public Optional<Trip> byLand(Origin origin, Destination dest, ComfortTier tier, int people, int nights) {
        return Stream.of(TravelMode.TRAIN, TravelMode.BUS, TravelMode.CAB)
                .flatMap(mode -> by(mode, origin, dest, tier, people, nights, mode == TravelMode.CAB ? 0 : 1).stream())
                .min(Comparator.comparingInt(Trip::perPerson));
    }

    public Optional<Trip> byAir(Origin origin, Destination dest, ComfortTier tier, int people, int nights) {
        return by(TravelMode.FLIGHT, origin, dest, tier, people, nights, 1);
    }

    /** The cheaper of the two. */
    public Optional<Trip> cheapest(Origin origin, Destination dest, ComfortTier tier, int people, int nights) {
        return Stream.of(byLand(origin, dest, tier, people, nights), byAir(origin, dest, tier, people, nights))
                .flatMap(Optional::stream).min(Comparator.comparingInt(Trip::perPerson));
    }

    /** @param mostTravelNights each way */
    private Optional<Trip> by(TravelMode mode, Origin origin, Destination dest, ComfortTier tier, int people, int nights, int mostTravelNights) {
        OptionalDouble hours = calculator.hoursOneWay(origin, dest, mode);
        if (hours.isEmpty()) {
            return Optional.empty();
        }
        int travelNights = TravelOptionCalculator.travelNights(mode, hours.getAsDouble());
        if (travelNights > mostTravelNights) {
            return Optional.empty();
        }
        TripQuery trip = new TripQuery(origin, dest, tier, Party.of(people, null, null, null), 1 + nights + 2 * travelNights, null);
        return Optional.of(calculator.calculate(trip, mode)).filter(TravelOption::available).map(way -> new Trip(trip, way));
    }
}
