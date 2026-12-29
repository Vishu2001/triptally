package dev.vishal.triptally.planner.mapper;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.model.City;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.Places;
import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.planner.dto.PlanResponse;
import dev.vishal.triptally.planner.dto.SuggestionResponse;
import dev.vishal.triptally.planner.engine.LegFinder;
import dev.vishal.triptally.planner.model.Leg;
import dev.vishal.triptally.planner.model.OneStopOffer;
import dev.vishal.triptally.planner.model.Suggestion;
import dev.vishal.triptally.planner.model.TravelOption;
import dev.vishal.triptally.planner.model.TripPlan;
import dev.vishal.triptally.planner.model.TripQuery;

/** Domain results → response DTOs (lowercase mode keys, hours rounded to the half hour). */
@Component
public class PlanMapper {

    private final Places places;
    private final LegFinder legs;

    public PlanMapper(Places places, LegFinder legs) {
        this.places = places;
        this.legs = legs;
    }

    public PlanResponse toResponse(TripPlan plan) {
        TripQuery q = plan.query();
        Destination d = q.destination();
        return new PlanResponse(
                new PlanResponse.DestinationSummary(d.key(), d.name(), d.state(), d.emoji(), d.bestMonths(), d.idealDays(), d.morePlaces(),
                        d.notice(), q.dates() != null && d.isClosed(q.dates().start(), q.dates().start().plusDays(q.days() - 1))),
                q.origin().label(),
                q.origin().nearestZone(),
                q.origin().isDelhi() ? null : q.origin().city().key(),
                q.origin().isDelhi() ? "Delhi" : q.origin().city().name(),
                q.origin().town(),
                q.origin().isDelhi() ? "DEL" : airportOf(q.origin().city()),
                legs.airports(q.origin(), d).map(Leg.Flight::to).orElse(null),
                q.origin().fromLocation(),
                q.tier().label(),
                q.people(),
                q.party().children(),
                q.party().toddlers(),
                q.party().infants(),
                q.days(),
                q.dates() == null ? null : q.dates().start(),
                q.dates() == null ? null : q.dates().start().plusDays(q.days() - 1),
                plan.requested() == null ? "any" : plan.requested().key(),
                plan.options().stream().map(this::toDto).toList(),
                key(plan.selected()),
                key(plan.cheapest()),
                key(plan.fastest()),
                plan.note(),
                plan.tip());
    }

    public SuggestionResponse toResponse(Suggestion s) {
        Destination d = s.trip().destination();
        TravelOption way = s.way();
        return new SuggestionResponse(d.key(), d.name(), d.emoji(), d.state(), d.bestMonths(), s.toKnow(),
                way.perPerson(), way.total(), way.mode().label(), way.mode().key(), halfHours(way.hoursOneWay()), way.nights());
    }

    /** Our times are estimates: to the half hour is as exact as they get. */
    public static double halfHours(double hours) {
        return Math.round(hours * 2) / 2.0;
    }

    private PlanResponse.TravelOptionDto toDto(TravelOption o) {
        return new PlanResponse.TravelOptionDto(
                o.mode().key(),
                o.mode().label(),
                o.available(),
                o.reason(),
                o.total(),
                o.perPerson(),
                o.perChild(),
                o.perToddler(),
                o.perInfant(),
                halfHours(o.hoursOneWay()),
                halfHours(o.travelHours()),
                o.nights(),
                o.overnight(),
                o.rushed(),
                o.easierDays(),
                o.easierNights(),
                o.lines().stream().map(l -> new PlanResponse.CostLineDto(l.group(), l.label(), l.detail(), l.amount())).toList(),
                o.itinerary().stream()
                        .map(day -> new PlanResponse.ItineraryDayDto(day.day(), day.title(), day.type().name().toLowerCase(), day.items(), day.ticketsPerPerson()))
                        .toList(),
                o.priceChanges().stream().map(c -> new PlanResponse.PriceChangeDto(c.what(), c.percent(), c.reason())).toList(),
                toDto(o.oneStop()),
                o.childNotes().stream().map(c -> new PlanResponse.ChildNoteDto(c.text(), c.source(), c.url())).toList());
    }

    private static PlanResponse.OneStopDto toDto(OneStopOffer offer) {
        return offer == null ? null : new PlanResponse.OneStopDto(offer.savingPerPerson(), offer.chosen(),
                offer.layovers().stream().map(l -> new PlanResponse.LayoverDto(l.direction(), l.minutes())).toList());
    }

    /** Not always the city's own: from Ludhiana people fly out of Chandigarh. */
    private String airportOf(City city) {
        Places.CityFacts facts = places.cities().get(city.key());
        return facts == null ? city.code() : facts.airport();
    }

    private static String key(TravelMode mode) {
        return mode == null ? null : mode.key();
    }
}
