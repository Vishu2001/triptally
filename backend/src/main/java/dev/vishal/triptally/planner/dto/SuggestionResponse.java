package dev.vishal.triptally.planner.dto;

import java.util.List;

/** DTO: one ranked destination for "not sure where to go?". */
public record SuggestionResponse(
        String key,
        String name,
        String emoji,
        String state,
        String bestMonths,
        int score,
        List<String> reasons,
        int perPerson,
        int total,
        String via
) {
}
