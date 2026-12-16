package dev.vishal.triptally.admin.dto;

import java.time.Instant;
import java.time.LocalDate;

import tools.jackson.databind.JsonNode;

/** The live catalog as the admin page edits it: the whole document plus its version details. */
public record CatalogDocument(long version, LocalDate checkedOn, String note, Instant createdAt, JsonNode catalog) {
}
