package dev.vishal.triptally.planner.service.impl;

import java.time.Month;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.stereotype.Service;

import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.fares.service.UsualFlights;
import dev.vishal.triptally.planner.dto.BudgetTripsRequest;
import dev.vishal.triptally.planner.dto.BudgetTripsResponse;
import dev.vishal.triptally.planner.dto.BudgetTripsResponse.Place;
import dev.vishal.triptally.planner.dto.BudgetTripsResponse.Stay;
import dev.vishal.triptally.planner.dto.BudgetTripsResponse.Way;
import dev.vishal.triptally.planner.dto.TripDay;
import dev.vishal.triptally.planner.engine.BudgetTrips;
import dev.vishal.triptally.planner.engine.BudgetTrips.PlaceTrips;
import dev.vishal.triptally.planner.engine.DatePricing;
import dev.vishal.triptally.planner.engine.LegFinder;
import dev.vishal.triptally.planner.engine.OriginResolver;
import dev.vishal.triptally.planner.mapper.PlanMapper;
import dev.vishal.triptally.planner.model.Origin;
import dev.vishal.triptally.planner.model.Party;
import dev.vishal.triptally.planner.service.BudgetTripsService;
import dev.vishal.triptally.planner.service.HourlyAnswers;

/**
 * Nobody waits for flight fares here: looking up dozens of routes for one list would be too much to ask. Those of the
 * big cities are looked up at night, and the others are marked as not checked lately.
 *
 * Answers are kept for a while, but not for a point on the map: we promise not to keep where someone is.
 */
@Service
public class BudgetTripsServiceImpl implements BudgetTripsService {

    private final HourlyAnswers<BudgetTripsRequest, BudgetTripsResponse> answers = new HourlyAnswers<>(this::workOut);
    private final OriginResolver origins;
    private final BudgetTrips trips;
    private final LegFinder legs;
    private final UsualFlights usualFlights;

    public BudgetTripsServiceImpl(OriginResolver origins, BudgetTrips trips, LegFinder legs, UsualFlights usualFlights) {
        this.origins = origins;
        this.trips = trips;
        this.legs = legs;
        this.usualFlights = usualFlights;
    }

    @Override
    public BudgetTripsResponse find(BudgetTripsRequest request) {
        return request.lat() == null ? answers.to(request) : workOut(request);
    }

    private BudgetTripsResponse workOut(BudgetTripsRequest request) {
        Origin origin = origins.resolve(request.zone(), request.city(), request.lat(), request.lng(), request.town(), request.near());
        return new BudgetTripsResponse(origin.label(), request.people(),
                trips.find(origin, Party.of(request.people(), null, null, null), TripDay.today()).stream().map(found -> toDto(found, origin)).toList());
    }

    private Place toDto(PlaceTrips found, Origin origin) {
        Destination place = found.place();
        return new Place(place.key(), place.name(), DatePricing.months(place.bestMonths()).stream().map(Month::getValue).sorted().toList(),
                found.ways().stream().map(way -> new Way(way.mode().key(), PlanMapper.halfHours(way.hoursOneWay()),
                        way.mode() == TravelMode.FLIGHT && isUnchecked(origin, place), way.stays().stream().map(BudgetTripsServiceImpl::toDto).toList())).toList());
    }

    private static Stay toDto(BudgetTrips.Stay stay) {
        Map<String, Integer> prices = new LinkedHashMap<>();
        stay.prices().forEach((style, price) -> prices.put(style.key(), price));
        return new Stay(stay.nights(), stay.days(), stay.tight(), stay.easierDays(), prices);
    }

    private boolean isUnchecked(Origin origin, Destination place) {
        return !origin.isDelhi() // Delhi's fares are in the catalog, checked every night
                && legs.airports(origin, place).filter(usualFlights::isUnchecked).isPresent();
    }
}
