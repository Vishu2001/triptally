package dev.vishal.triptally.accounts.model;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;

/**
 * A trip someone planned: the last one to this place. In JSON as it's saved.
 *
 * @param link      the plan's address, after the "?". The website never puts a traveller's own position in it
 * @param perPerson what it cost each of them that day
 * @param shared    a friend sent the link, so where it starts says nothing about this traveller
 * @param at        when it was planned, in milliseconds since 1970
 */
public record SavedTrip(
        @NotNull(message = "Which place?")
        @Pattern(regexp = "[a-z]{2,40}", message = "That isn't a place")
        String place,

        @NotNull(message = "Which plan?")
        @Pattern(regexp = "[\\w*.+%=&-]{1,4000}", message = "That isn't a plan's address")
        String link,

        @NotNull(message = "How many days?")
        @Min(value = 2, message = "A trip needs at least 2 days")
        @Max(value = 15, message = "At most 15 days")
        Integer days,

        @NotNull(message = "Pick a way of travelling")
        @Pattern(regexp = "train|bus|flight|cab", message = "Mode must be train, bus, flight or cab")
        String mode,

        @NotNull(message = "What did it cost?")
        @Positive(message = "What did it cost?")
        Integer perPerson,

        boolean shared,

        @NotNull(message = "When was it planned?")
        @Positive(message = "When was it planned?")
        Long at
) {
}
