package dev.vishal.triptally.planner.model;

import java.util.List;
import java.util.Set;

/**
 * The traveller's own changes to the suggested days: places they don't want, and places of their own.
 *
 * @param skip   recommended stops to drop, by their exact text
 * @param extras places the traveller added
 */
public record PlanEdits(Set<String> skip, List<ExtraPlace> extras) {

    public static final PlanEdits NONE = new PlanEdits(Set.of(), List.of());

    /**
     * A place the traveller added.
     *
     * @param feePerPerson entry ticket or activity cost per person, 0 if free
     * @param slot         which sightseeing day it goes on, counting from 0 (too large = the last one)
     */
    public record ExtraPlace(String name, int feePerPerson, int slot) {
    }
}
