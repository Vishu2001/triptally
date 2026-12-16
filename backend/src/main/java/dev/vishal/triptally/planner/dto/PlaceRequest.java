package dev.vishal.triptally.planner.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** DTO: a place the traveller added to their days. */
public record PlaceRequest(
        @NotBlank(message = "Give the place a name")
        @Size(max = 60, message = "Keep place names under 60 characters")
        String name,

        @Min(value = 0, message = "A ticket can't cost less than ₹0")
        @Max(value = 20000, message = "Ticket price looks too high (max ₹20,000 per person)")
        Integer feePerPerson,

        @Min(value = 0, message = "Pick a day for the place")
        @Max(value = 14, message = "Pick a day for the place")
        Integer slot
) {
}
