package dev.vishal.triptally.planner.model;

/**
 * What the travel dates did to one price, so the traveller can see why it moved.
 *
 * @param percent against the usual price: 35 = costs 35% more, -20 = 20% less, 0 = no change
 * @param reason  empty when the usual price applies for no particular reason
 */
public record PriceChange(String what, int percent, String reason) {
}
