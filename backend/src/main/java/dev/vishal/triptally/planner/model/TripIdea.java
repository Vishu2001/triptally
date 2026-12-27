package dev.vishal.triptally.planner.model;

import java.time.LocalDate;

import dev.vishal.triptally.catalog.model.Destination;

/**
 * A place to go on a long weekend, priced by the way of travelling that costs least.
 *
 * @param start the day they leave home: the evening before the first day off when they travel by night
 * @param days  from that day until they're home again
 */
public record TripIdea(Destination destination, LocalDate start, int days, TravelOption way, boolean offSeason) {

    public int perPerson() {
        return way.perPerson();
    }
}
