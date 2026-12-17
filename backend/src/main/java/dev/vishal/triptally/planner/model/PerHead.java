package dev.vishal.triptally.planner.model;

/** A price for each age group: adults (12 and older), children (5 to 11), toddlers (2 to 4) and infants (under 2). */
public record PerHead(double adult, double child, double toddler, double infant) {

    public static PerHead same(double price) {
        return new PerHead(price, price, price, price);
    }

    /** Where everyone needs a place but the under-5s, who ride on a lap. */
    public static PerHead lapFree(double price) {
        return new PerHead(price, price, 0, 0);
    }

    /** Children eat about half of what an adult does, and the smallest a quarter. */
    public static PerHead meals(double price) {
        return new PerHead(price, Math.round(price / 2), Math.round(price / 4), Math.round(price / 4));
    }

    /** Entry tickets: many monuments are free for children and many rides aren't, so half is the middle. */
    public static PerHead entry(double price) {
        return new PerHead(price, Math.round(price / 2), 0, 0);
    }

    public PerHead withChild(double price) {
        return new PerHead(adult, price, toddler, infant);
    }

    public PerHead withInfant(double price) {
        return new PerHead(adult, child, toddler, price);
    }

    public PerHead times(double factor) {
        return new PerHead(adult * factor, child * factor, toddler * factor, infant * factor);
    }

    public PerHead plus(PerHead o) {
        return new PerHead(adult + o.adult, child + o.child, toddler + o.toddler, infant + o.infant);
    }
}
