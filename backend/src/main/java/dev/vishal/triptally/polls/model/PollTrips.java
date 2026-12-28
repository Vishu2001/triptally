package dev.vishal.triptally.polls.model;

import java.time.LocalDate;
import java.util.List;
import java.util.Objects;

import dev.vishal.triptally.planner.dto.TripDay;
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
 * What friends choose from: trips from the same start for the same group, each to another place. The JSON body of
 * POST /api/polls, and saved as it is.
 *
 * @param town the town at lat/lng. Always there with them: a point on the map alone would be where someone is
 */
public record PollTrips(
        String zone,
        String city,

        @DecimalMin(value = "-90", message = "Latitude must be between -90 and 90")
        @DecimalMax(value = "90", message = "Latitude must be between -90 and 90")
        Double lat,

        @DecimalMin(value = "-180", message = "Longitude must be between -180 and 180")
        @DecimalMax(value = "180", message = "Longitude must be between -180 and 180")
        Double lng,

        @Pattern(regexp = "[\\p{L}\\p{M}\\p{N} .'’()/-]{2,60}", message = "That isn't a town's name")
        String town,

        @NotNull(message = "How many people are going?")
        @Min(value = 1, message = "At least 1 person")
        @Max(value = 20, message = "At most 20 people")
        Integer people,

        @Min(value = 0, message = "Children can't be negative")
        Integer children,

        @Min(value = 0, message = "Children can't be negative")
        Integer toddlers,

        @Min(value = 0, message = "Children can't be negative")
        Integer infants,

        @NotNull(message = "Pick 2 to 5 places")
        @Size(min = 2, max = 5, message = "Pick 2 to 5 places")
        List<@Valid @NotNull Trip> trips
) {

    /** @param startDate the day they leave home, or null for usual prices */
    public record Trip(
            @NotBlank(message = "Pick a destination")
            String destination,

            @NotNull(message = "How many days?")
            @Min(value = 2, message = "A trip needs at least 2 days")
            @Max(value = 15, message = "At most 15 days")
            Integer days,

            @NotBlank(message = "Pick a comfort level")
            String tier,

            @NotNull(message = "Pick a way of travelling")
            @Pattern(regexp = "train|bus|flight|cab", message = "Mode must be train, bus, flight or cab")
            String mode,

            LocalDate startDate,

            /** True for flights with one stop, as in a plan. */
            Boolean oneStop
    ) {

        @AssertTrue(message = "Pick a start date between today and a year from now")
        public boolean isStartDateInRange() {
            return TripDay.inRange(startDate);
        }
    }

    public boolean has(String destination) {
        return trips.stream().anyMatch(trip -> trip.destination().equals(destination));
    }

    // Bean Validation runs these as property checks.

    @AssertTrue(message = "Pick the city or town you're starting from")
    public boolean isStart() {
        return lat == null && lng == null ? isFilled(zone) || isFilled(city) : lat != null && lng != null && isFilled(town);
    }

    /** Children travel with someone of 12 or older. */
    @AssertTrue(message = "At least one traveller has to be 12 or older")
    public boolean isSomeoneOlder() {
        return people == null || Party.isPossible(people, children, toddlers, infants);
    }

    @AssertTrue(message = "Pick each place only once")
    public boolean isEachPlaceOnce() {
        return trips == null || trips.stream().filter(Objects::nonNull).map(Trip::destination).distinct().count() == trips.size();
    }

    private static boolean isFilled(String s) {
        return s != null && !s.isBlank();
    }
}
