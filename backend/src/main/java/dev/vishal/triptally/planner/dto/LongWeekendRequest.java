package dev.vishal.triptally.planner.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * DTO: the JSON body of POST /api/long-weekends. The start is sent as in {@link SuggestionRequest}.
 *
 * @param list whose holidays to go by, "India" or a state: an office can follow another list than its city's.
 *             Optional: without it, the start's own.
 */
public record LongWeekendRequest(
        String zone,
        String city,

        @DecimalMin(value = "-90", message = "Latitude must be between -90 and 90")
        @DecimalMax(value = "90", message = "Latitude must be between -90 and 90")
        Double lat,

        @DecimalMin(value = "-180", message = "Longitude must be between -180 and 180")
        @DecimalMax(value = "180", message = "Longitude must be between -180 and 180")
        Double lng,

        @Size(max = 60, message = "That town's name is too long")
        String town,

        @Size(max = 60, message = "That town's name is too long")
        String near,

        @NotNull(message = "How many people are going?")
        @Min(value = 1, message = "At least 1 person")
        @Max(value = 20, message = "At most 20 people")
        Integer people,

        @NotBlank(message = "Pick a comfort level")
        String tier,

        String list
) {

    /** Bean Validation runs this as a property check ("start"): one starting point is required. */
    @AssertTrue(message = "Pick where you're starting from or share your location")
    public boolean isStart() {
        return (lat != null && lng != null) || (zone != null && !zone.isBlank()) || (city != null && !city.isBlank());
    }
}
