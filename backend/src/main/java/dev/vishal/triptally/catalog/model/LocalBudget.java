package dev.vishal.triptally.catalog.model;

/**
 * How budget travellers get around at the destination. Either a per-person daily cost
 * (shared jeeps, local buses) or a vehicle rented per day (scooty, auto) with a capacity.
 */
public record LocalBudget(String label, Integer capacity, Integer perDay, Integer perPerson) {

    public boolean isPerPerson() {
        return perPerson != null;
    }
}
