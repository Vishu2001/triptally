package dev.vishal.triptally.planner.model;

import java.time.LocalDate;

import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.TravelMode;

/**
 * A place to go on a long weekend, priced by the way of travelling that costs least.
 *
 * @param trip starts the evening before the first day off when they travel by night, and ends when they're home again
 */
public record TripIdea(TripQuery trip, TravelOption way, boolean offSeason) {

    public Destination destination() {
        return trip.destination();
    }

    /** The day they leave home. */
    public LocalDate start() {
        return trip.dates().start();
    }

    public int days() {
        return trip.days();
    }

    public int perPerson() {
        return way.perPerson();
    }

    public boolean byAir() {
        return way.mode() == TravelMode.FLIGHT;
    }
}
