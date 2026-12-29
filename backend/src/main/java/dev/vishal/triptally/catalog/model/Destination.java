package dev.vishal.triptally.catalog.model;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * A place you can travel to.
 *
 * @param hotelPerNight room rate per night, keyed by comfort tier
 * @param routes        how to get there, keyed by {@link TravelMode#key()}; a missing mode isn't practical
 * @param morePlaces    places beyond the suggested days, offered when the traveller adds their own
 * @param lesserKnown   a place that few have in mind: famous ones that cost a bit more are suggested before it
 * @param notice        a sentence to read before booking: when it's closed and why, or to check the travel advice. Null for most places
 * @param closedMonths  the months (1 to 12) it's closed in, when that's what the notice is about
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
        List<PlaceIdea> morePlaces,
        Boolean lesserKnown,
        String notice,
        List<Integer> closedMonths
) {

    public Destination {
        morePlaces = morePlaces == null ? List.of() : List.copyOf(morePlaces);
        lesserKnown = Boolean.TRUE.equals(lesserKnown); // only in the file when it's true
        closedMonths = closedMonths == null ? List.of() : List.copyOf(closedMonths);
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

    /** The city that all the hand-checked routes start in: whoever starts there is there already. */
    public boolean delhiItself() {
        return "delhi".equals(key);
    }

    /** Whether it's closed on any of these days. */
    public boolean isClosed(LocalDate from, LocalDate to) {
        return !closedMonths.isEmpty() && from.datesUntil(to.plusDays(1)).anyMatch(day -> closedMonths.contains(day.getMonthValue()));
    }

    /** Whether to offer it to someone who didn't ask for it: not while it's closed, nor with a warning about going at all. */
    public boolean canBeSuggested(LocalDate from, LocalDate to) {
        return closedMonths.isEmpty() ? notice == null : !isClosed(from, to);
    }
}
