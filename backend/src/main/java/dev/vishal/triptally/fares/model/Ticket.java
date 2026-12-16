package dev.vishal.triptally.fares.model;

/**
 * A one-way ticket someone found lately.
 *
 * @param price         rupees, cheapest seat
 * @param stops         0 for a direct flight
 * @param flyingMinutes time in the air
 * @param totalMinutes  take-off to final landing, waiting between flights included
 */
public record Ticket(int price, int stops, int flyingMinutes, int totalMinutes) {

    /** Under this, one late flight means a missed one. */
    static final int SHORTEST_LAYOVER = 45;
    static final int LONGEST_LAYOVER = 240;

    public int layoverMinutes() {
        return totalMinutes - flyingMinutes;
    }

    /** One stop with a wait most people would accept to save money. */
    public boolean easyOneStop() {
        return stops == 1 && layoverMinutes() >= SHORTEST_LAYOVER && layoverMinutes() <= LONGEST_LAYOVER;
    }
}
