package dev.vishal.triptally.planner.dto;

import java.util.List;

/**
 * DTO: one place for "not sure where to go?", the best first.
 *
 * @param reasons what to know about this trip, a few words each; can be empty
 * @param via     the way of travelling that suits the trip best, as it's shown; mode is its key
 */
public record SuggestionResponse(
        String key,
        String name,
        String emoji,
        String state,
        String bestMonths,
        List<String> reasons,
        int perPerson,
        int total,
        String via,
        String mode,
        double hoursOneWay,
        int nights
) {
}
