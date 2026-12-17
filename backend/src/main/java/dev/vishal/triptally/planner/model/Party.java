package dev.vishal.triptally.planner.model;

import static dev.vishal.triptally.planner.engine.Money.inr;

import java.util.ArrayList;
import java.util.List;

/**
 * Who's going. Ages are on the day of travel.
 *
 * @param people   everyone, children included
 * @param children 5 to 11 years old
 * @param toddlers 2 to 4
 * @param infants  under 2: they fly on a lap
 */
public record Party(int people, int children, int toddlers, int infants) {

    public static Party of(int people, Integer children, Integer toddlers, Integer infants) {
        return new Party(people, orZero(children), orZero(toddlers), orZero(infants));
    }

    public static boolean isPossible(int people, Integer children, Integer toddlers, Integer infants) {
        // long: huge numbers mustn't add up to a small one
        return (long) orZero(children) + orZero(toddlers) + orZero(infants) < people;
    }

    private static int orZero(Integer n) {
        return n == null ? 0 : n;
    }

    public int adults() {
        return people - children - toddlers - infants;
    }

    public int underFive() {
        return toddlers + infants;
    }

    public boolean hasChildren() {
        return children + underFive() > 0;
    }

    public Party withOneMoreAdult() {
        return new Party(people + 1, children, toddlers, infants);
    }

    public double total(PerHead price) {
        return adults() * price.adult() + children * price.child() + toddlers * price.toddler() + infants * price.infant();
    }

    /** "3 × ₹1,200", or with children "2 adults × ₹1,200 + 1 child × ₹600 + 1 toddler free". */
    public String times(PerHead price) {
        if (!hasChildren()) {
            return people + " × " + inr(price.adult());
        }
        List<String> parts = new ArrayList<>();
        add(parts, adults(), adults() == 1 ? "adult" : "adults", price.adult());
        add(parts, children, children == 1 ? "child" : "children", price.child());
        add(parts, toddlers, toddlers == 1 ? "toddler" : "toddlers", price.toddler());
        add(parts, infants, infants == 1 ? "infant" : "infants", price.infant());
        return String.join(" + ", parts);
    }

    private static void add(List<String> parts, int count, String who, double price) {
        if (count > 0) {
            parts.add(count + " " + who + (price == 0 ? " free" : " × " + inr(price)));
        }
    }
}
