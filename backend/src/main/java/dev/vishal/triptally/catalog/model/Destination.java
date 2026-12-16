package dev.vishal.triptally.catalog.model;

import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * A place you can travel to.
 *
 * @param hotelPerNight room rate per night, keyed by comfort tier
 * @param routes        how to get there, keyed by {@link TravelMode#key()}; a missing mode isn't practical
 * @param morePlaces    places beyond the suggested days, offered when the traveller adds their own
 */
public record Destination(
        String key,
        String name,
        String state,
        String emoji,
        List<String> vibes,
        int minDays,
        int idealDays,
        String bestMonths,
        double foodMultiplier,
        Map<String, Integer> hotelPerNight,
        Map<String, Route> routes,
        LocalBudget localBudget,
        List<SightDay> sights,
        List<PlaceIdea> morePlaces
) {

    public Destination {
        morePlaces = morePlaces == null ? List.of() : List.copyOf(morePlaces);
    }

    public Optional<Route> route(TravelMode mode) {
        return Optional.ofNullable(routes.get(mode.key()));
    }

    /** Days to see every suggested place: one travel day each way plus the sightseeing days, never under the ideal. */
    public int recommendedDays() {
        return Math.max(idealDays, sights.size() + 2);
    }

    public int hotelRate(String tierKey) {
        return hotelPerNight.get(tierKey);
    }
}
