package dev.vishal.triptally.planner.service.impl;

import java.time.Month;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.IntStream;
import java.util.stream.Stream;

import org.springframework.stereotype.Service;

import dev.vishal.triptally.catalog.model.ComfortTier;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.Places;
import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.common.exception.UnknownOptionException;
import dev.vishal.triptally.fares.service.UsualFlights;
import dev.vishal.triptally.planner.dto.CityCostsResponse;
import dev.vishal.triptally.planner.dto.PlanRequest;
import dev.vishal.triptally.planner.dto.PlanResponse;
import dev.vishal.triptally.planner.dto.TripCostResponse;
import dev.vishal.triptally.planner.dto.TripCostResponse.Arrival;
import dev.vishal.triptally.planner.dto.TripCostResponse.Example;
import dev.vishal.triptally.planner.dto.TripCostResponse.From;
import dev.vishal.triptally.planner.dto.TripCostResponse.SightDay;
import dev.vishal.triptally.planner.dto.TripCostResponse.Variant;
import dev.vishal.triptally.planner.dto.TripCostResponse.Way;
import dev.vishal.triptally.planner.engine.DatePricing;
import dev.vishal.triptally.planner.engine.LegFinder;
import dev.vishal.triptally.planner.engine.NightsThere;
import dev.vishal.triptally.planner.engine.NightsThere.Trip;
import dev.vishal.triptally.planner.engine.OriginResolver;
import dev.vishal.triptally.planner.mapper.PlanMapper;
import dev.vishal.triptally.planner.model.Origin;
import dev.vishal.triptally.planner.service.PlannerService;
import dev.vishal.triptally.planner.service.TripCostService;

/** Nobody waits for flight fares here: those between these cities and places are looked up at night. */
@Service
public class TripCostServiceImpl implements TripCostService {

    /** Four friends in Comfort, unless something else is said. */
    static final int PEOPLE = 4;
    static final String TIER = "standard";
    /** Other sizes to show the price for. */
    static final List<Integer> GROUPS = List.of(1, 2, PEOPLE, 6);
    /** How many lengths of stay to show, from one night less than usual. A single night is hardly a trip. */
    static final int STAYS = 4;
    static final int SHORTEST_STAY = 2;

    private final CatalogRepository catalog;
    private final Places places;
    private final OriginResolver origins;
    private final LegFinder legs;
    private final NightsThere nightsThere;
    private final UsualFlights usualFlights;
    private final PlannerService planner;
    private final HourlyAnswers<String, TripCostResponse> toPlaces = new HourlyAnswers<>(this::workOutTo);
    private final HourlyAnswers<String, CityCostsResponse> fromCities = new HourlyAnswers<>(this::workOutFrom);

    public TripCostServiceImpl(CatalogRepository catalog, Places places, OriginResolver origins, LegFinder legs, NightsThere nightsThere,
                               UsualFlights usualFlights, PlannerService planner) {
        this.catalog = catalog;
        this.places = places;
        this.origins = origins;
        this.legs = legs;
        this.nightsThere = nightsThere;
        this.usualFlights = usualFlights;
        this.planner = planner;
    }

    @Override
    public TripCostResponse to(String destination) {
        return toPlaces.to(destination);
    }

    @Override
    public CityCostsResponse from(String city) {
        return fromCities.to(city);
    }

    private TripCostResponse workOutTo(String destination) {
        Destination dest = catalog.findDestination(destination).orElseThrow(() -> new UnknownOptionException("destination", destination));
        ComfortTier tier = catalog.findTier(TIER).orElseThrow();
        int nights = nights(dest);
        List<From> from = places.bigCities().stream().map(city -> {
            Origin origin = origins.resolve(city);
            return new From(city, nameOf(origin), land(origin, dest, tier, nights), flight(origin, dest, tier, nights));
        }).filter(f -> f.land() != null || f.flight() != null).sorted(Comparator.comparingInt(TripCostServiceImpl::cheapest)).toList();
        return new TripCostResponse(dest.key(), dest.name(), dest.state(), nights, PEOPLE, from, example(dest, tier, nights),
                dest.sights().stream().map(s -> new SightDay(s.title(), s.items(), (int) Math.round(s.feePerPerson() * tier.feeMultiplier()))).toList(),
                arrivals(dest), dest.bestMonths(), DatePricing.months(dest.bestMonths()).stream().map(Month::getValue).sorted().toList(),
                catalog.pricesCheckedOn(), usualFlights.checkedOn());
    }

    private CityCostsResponse workOutFrom(String city) {
        if (!places.bigCities().contains(city)) {
            throw new UnknownOptionException("city", city);
        }
        Origin origin = origins.resolve(city);
        ComfortTier tier = catalog.findTier(TIER).orElseThrow();
        return new CityCostsResponse(city, nameOf(origin), PEOPLE, catalog.findDestinations().stream().map(dest -> new CityCostsResponse.Place(
                dest.key(), dest.name(), nights(dest), land(origin, dest, tier, nights(dest)), flight(origin, dest, tier, nights(dest)))).toList());
    }

    /** Enough to see most of the place, without days to fill. */
    private static int nights(Destination dest) {
        return Math.min(dest.sights().size(), dest.idealDays());
    }

    private static String nameOf(Origin origin) {
        return origin.isDelhi() ? "Delhi" : origin.city().name();
    }

    private Way land(Origin origin, Destination dest, ComfortTier tier, int nights) {
        return nightsThere.byLand(origin, dest, tier, PEOPLE, nights).map(TripCostServiceImpl::toDto).orElse(null);
    }

    private Way flight(Origin origin, Destination dest, ComfortTier tier, int nights) {
        return nightsThere.byAir(origin, dest, tier, PEOPLE, nights).map(TripCostServiceImpl::toDto).orElse(null);
    }

    private static Way toDto(Trip trip) {
        return new Way(trip.way().mode().key(), PlanMapper.halfHours(trip.way().hoursOneWay()), trip.query().days(), trip.perPerson());
    }

    private static int cheapest(From from) {
        return Stream.of(from.land(), from.flight()).filter(Objects::nonNull).mapToInt(Way::perPerson).min().orElseThrow();
    }

    private Example example(Destination dest, ComfortTier tier, int nights) {
        String city = places.destinations().get(dest.key()).mainCity();
        Origin origin = origins.resolve(city);
        Trip trip = nightsThere.cheapest(origin, dest, tier, PEOPLE, nights).orElseThrow();
        PlanResponse plan = planner.plan(new PlanRequest(origin.isDelhi() ? city : null, origin.isDelhi() ? null : city, null, null, null, null,
                dest.key(), PEOPLE, null, null, null, trip.query().days(), TIER, trip.way().mode().key(), null, null, null, null));
        int shortest = Math.max(SHORTEST_STAY, nights - 1);
        return new Example(city, nameOf(origin), plan.days(),
                plan.options().stream().filter(option -> option.mode().equals(plan.selected())).findFirst().orElseThrow(),
                variants(IntStream.range(shortest, shortest + STAYS).boxed().toList(), n -> nightsThere.cheapest(origin, dest, tier, PEOPLE, n)),
                variants(catalog.findTiers(), t -> nightsThere.cheapest(origin, dest, t, PEOPLE, nights)),
                variants(GROUPS, people -> nightsThere.cheapest(origin, dest, tier, people, nights)));
    }

    private static <T> List<Variant> variants(List<T> changes, Function<T, Optional<Trip>> trip) {
        return changes.stream().map(trip).flatMap(Optional::stream).map(t -> new Variant(t.way().nights(), t.query().tier().key(), t.query().tier().label(),
                t.query().people(), t.way().mode().key(), t.query().days(), t.perPerson())).toList();
    }

    private List<Arrival> arrivals(Destination dest) {
        List<Arrival> arrivals = new ArrayList<>();
        for (TravelMode mode : List.of(TravelMode.TRAIN, TravelMode.BUS, TravelMode.FLIGHT)) {
            legs.arrival(dest, mode).ifPresent(to -> arrivals.add(new Arrival(mode.key(), to.arrival(), to.lastMile().km(), to.lastMile().hours(), false)));
        }
        if (places.destinations().get(dest.key()).fly() != null) {
            dest.route(TravelMode.FLIGHT).ifPresent(r ->
                    arrivals.add(new Arrival(TravelMode.FLIGHT.key(), r.arrival(), r.lastMile().km(), r.lastMile().hours(), true)));
        }
        return arrivals;
    }
}
