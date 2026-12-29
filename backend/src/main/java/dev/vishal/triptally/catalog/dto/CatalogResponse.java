package dev.vishal.triptally.catalog.dto;

import java.time.LocalDate;
import java.util.List;

/** DTO: GET /api/catalog, everything the planner form needs to draw its dropdowns. */
public record CatalogResponse(
        List<Option> zones,
        List<CityOption> cities,
        List<TierOption> tiers,
        List<DestinationOption> destinations,
        List<String> vibes,
        LocalDate pricesCheckedOn,
        /** Newest automatic check of flight fares, or null when there has been none. */
        LocalDate flightFaresCheckedOn
) {

    public record Option(String key, String label) {
    }

    /**
     * @param ways how each destination can be reached from this city: one hex digit for each, in the order of {@code destinations}.
     *             It adds up train 1, bus 2, flight 4 and cab 8. With hundreds of cities and places, names would make this answer huge
     */
    public record CityOption(String key, String label, String ways) {
    }

    public record TierOption(String key, String label, String hint) {
    }

    /**
     * @param minDays         shorter than this and the trip is rushed
     * @param modes           ways to get there from Delhi NCR: train, bus, flight, cab
     * @param recommendedDays enough to see every suggested place: a travel day each way plus the sightseeing days
     */
    public record DestinationOption(String key, String name, String state, String emoji, int idealDays, int minDays, int recommendedDays,
                                    List<String> modes) {
    }
}
