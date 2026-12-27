package dev.vishal.triptally.planner.service.impl;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.fares.service.DatedFares;
import dev.vishal.triptally.fares.service.UsualFlights;
import dev.vishal.triptally.planner.engine.LegFinder;
import dev.vishal.triptally.planner.model.Leg;
import dev.vishal.triptally.planner.model.TripQuery;

/**
 * The one step that asks the internet, before any pricing: the engine then reads what was found.
 * Plans and the list of long weekends both start with it, so a trip has the same price in both.
 */
@Component
public class FareFetcher {

    private final LegFinder legs;
    private final UsualFlights usualFlights;
    private final DatedFares datedFares;

    public FareFetcher(LegFinder legs, UsualFlights usualFlights, DatedFares datedFares) {
        this.legs = legs;
        this.usualFlights = usualFlights;
        this.datedFares = datedFares;
    }

    /**
     * Looks up what it takes to price these trips by air. Many take about as long as one. Never throws.
     *
     * @param withStops also look for flights with a stop from Delhi; from other cities they're always needed
     */
    public void fetch(Collection<TripQuery> trips, boolean withStops) {
        Set<Leg.Flight> routes = new LinkedHashSet<>();
        List<DatedFares.ReturnFlight> flights = new ArrayList<>();
        for (TripQuery trip : trips) {
            legs.airports(trip.origin(), trip.destination()).ifPresent(airports -> {
                boolean delhi = trip.origin().isDelhi();
                if (!delhi) { // Delhi's usual fares are in the catalog, checked every night
                    routes.add(airports);
                }
                if (trip.dates() != null) {
                    LocalDate start = trip.dates().start();
                    flights.add(new DatedFares.ReturnFlight(airports.from(), airports.to(), start, start.plusDays(trip.days() - 1), withStops || !delhi));
                }
            });
        }
        usualFlights.refresh(routes);
        datedFares.refresh(flights);
    }
}
