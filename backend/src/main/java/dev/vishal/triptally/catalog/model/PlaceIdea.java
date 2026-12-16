package dev.vishal.triptally.catalog.model;

/**
 * A place worth adding that isn't in the suggested days, offered when the traveller adds their own.
 *
 * @param feePerPerson a typical ticket or activity cost per person, 0 if free (the traveller can change it)
 */
public record PlaceIdea(String name, int feePerPerson) {
}
