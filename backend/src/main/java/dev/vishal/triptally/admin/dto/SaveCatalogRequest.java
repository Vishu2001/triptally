package dev.vishal.triptally.admin.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import tools.jackson.databind.JsonNode;

/**
 * New prices to make live.
 *
 * @param catalog   the whole catalog document, edited
 * @param checkedOn the day these prices were checked against real ones
 * @param note      what changed, kept in the history
 */
public record SaveCatalogRequest(
        @NotNull(message = "Send the catalog") JsonNode catalog,
        @NotNull(message = "Say when the prices were checked") @PastOrPresent(message = "Can't be in the future") LocalDate checkedOn,
        @NotBlank(message = "Say what changed") @Size(max = 200, message = "Keep it under 200 characters") String note
) {
}
