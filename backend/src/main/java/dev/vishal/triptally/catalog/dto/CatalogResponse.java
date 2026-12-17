package dev.vishal.triptally.catalog.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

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

    /** @param modes ways to get to each destination from this city, by destination key: train, bus, flight, cab. Not listed = all of them */
    public record CityOption(String key, String label, Map<String, List<String>> modes) {
    }

    public record TierOption(String key, String label, String hint) {
    }

    /**
     * @param minDays         shorter than this and the trip is rushed
     * @param modes           ways to get there from Delhi NCR: train, bus, flight, cab
     * @param recommendedDays enough to see every suggested place: a travel day each way plus the sightseeing days
     */
    public record DestinationOption(String key, String name, String emoji, int idealDays, int minDays, int recommendedDays,
                                    List<String> modes) {
    }
}
