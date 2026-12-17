package dev.vishal.triptally.planner.dto;

import java.time.LocalDate;
import java.util.List;

import dev.vishal.triptally.planner.model.Party;

import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * DTO: the JSON body of POST /api/plans.
 * Start from a zone, a city, or a point on the map (lat + lng: a smaller town or the traveller's GPS location);
 * the point wins if several are sent.
 *
 * @param mode "any" (or empty) = show the cheapest; otherwise train / bus / flight / cab
 */
public record PlanRequest(
        /** A Delhi NCR zone key, or null when a city or lat/lng is sent. */
        String zone,
        /** A city outside Delhi NCR, or null. */
        String city,

        @DecimalMin(value = "-90", message = "Latitude must be between -90 and 90")
        @DecimalMax(value = "90", message = "Latitude must be between -90 and 90")
        Double lat,

        @DecimalMin(value = "-180", message = "Longitude must be between -180 and 180")
        @DecimalMax(value = "180", message = "Longitude must be between -180 and 180")
        Double lng,

        /** The town at lat/lng, when a smaller town was picked from the list. Optional. */
        @Size(max = 60, message = "That town's name is too long")
        String town,

        /** The town nearest to lat/lng, when that's where the traveller is. Optional. */
        @Size(max = 60, message = "That town's name is too long")
        String near,

        @NotBlank(message = "Pick a destination")
        String destination,

        @NotNull(message = "How many people are going?")
        @Min(value = 1, message = "At least 1 person")
        @Max(value = 20, message = "At most 20 people")
        Integer people,

        /** How many of them are 5 to 11. Optional. */
        @Min(value = 0, message = "Children can't be negative")
        Integer children,

        /** How many of them are 2 to 4. Optional. */
        @Min(value = 0, message = "Children can't be negative")
        Integer toddlers,

        /** How many of them are under 2: they fly on a lap. Optional. */
        @Min(value = 0, message = "Children can't be negative")
        Integer infants,

        @NotNull(message = "How many days?")
        @Min(value = 2, message = "A trip needs at least 2 days")
        @Max(value = 15, message = "At most 15 days")
        Integer days,

        @NotBlank(message = "Pick a comfort level")
        String tier,

        @Pattern(regexp = "any|train|bus|flight|cab", message = "Mode must be any, train, bus, flight or cab")
        String mode,

        /** Suggested stops the traveller removed, by their exact text. Optional. */
        @Size(max = 40, message = "Too many removed places")
        List<@NotBlank @Size(max = 120) String> skip,

        /** Places the traveller added. Optional. */
        @Size(max = 20, message = "You can add up to 20 places of your own")
        List<@Valid @NotNull PlaceRequest> extras,

        /** The day they leave home, or null for usual prices. Optional. */
        LocalDate startDate,

        /** True to use flights with one stop where they save money on a longer trip. Optional. */
        Boolean oneStop
) {

    /** Bean Validation runs this as a property check ("start"): one starting point is required. */
    @AssertTrue(message = "Pick where you're starting from or share your location")
    public boolean isStart() {
        return (lat != null && lng != null) || (zone != null && !zone.isBlank()) || (city != null && !city.isBlank());
    }

    /** Children travel with someone of 12 or older. */
    @AssertTrue(message = "At least one traveller has to be 12 or older")
    public boolean isSomeoneOlder() {
        return people == null || Party.isPossible(people, children, toddlers, infants);
    }

    /** Airlines sell about a year ahead, so a later date couldn't be priced. */
    @AssertTrue(message = "Pick a start date between today and a year from now")
    public boolean isStartDateInRange() {
        return TripDay.inRange(startDate);
    }
}
