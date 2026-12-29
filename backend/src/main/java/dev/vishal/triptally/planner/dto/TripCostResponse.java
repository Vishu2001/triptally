package dev.vishal.triptally.planner.dto;

import java.time.LocalDate;
import java.util.List;

/**
 * DTO: what a trip to one place costs, for its page on the website. Prices are for one person of the group, without travel
 * dates, and each is what POST /api/plans answers for the same start, days, group, style and way of travelling.
 *
 * @param nights     at the place, wherever they come from
 * @param people     in the group
 * @param from       the big cities, the cheapest first
 * @param example    the trip in full, from the city many visitors come from
 * @param sights     what to see, a day at a time; not all of it fits those nights
 * @param arrivals   where each way of travelling gets them, and the last stretch
 * @param goodMonths the best months as numbers, 1 to 12
 */
public record TripCostResponse(String destination, String name, String state, int nights, int people, List<From> from, Example example,
                               List<SightDay> sights, List<Arrival> arrivals, String bestMonths, List<Integer> goodMonths, String notice,
                               LocalDate pricesCheckedOn, LocalDate flightFaresCheckedOn) {

    /**
     * @param city   its key, or a Delhi zone's
     * @param land   the cheapest by train, bus or road; null when that takes too long
     * @param flight null when it's too close to fly
     */
    public record From(String city, String name, Way land, Way flight) {
    }

    /** @param days from leaving home to being back */
    public record Way(String mode, double hoursOneWay, int days, int perPerson) {
    }

    /**
     * @param trip   the cheapest way there, with its bill and its days
     * @param nights the same trip with one thing changed: how long, in what style, or how many go
     */
    public record Example(String city, String name, int days, PlanResponse.TravelOptionDto trip, List<Variant> nights, List<Variant> styles,
                          List<Variant> groups) {
    }

    /** @param style the tier's name, as travellers know it */
    public record Variant(int nights, String tier, String style, int people, String mode, int days, int perPerson) {
    }

    public record SightDay(String title, List<String> stops, int ticketsPerPerson) {
    }

    /** @param fromDelhi only trips from Delhi arrive here */
    public record Arrival(String mode, String place, int km, double hours, boolean fromDelhi) {
    }
}
