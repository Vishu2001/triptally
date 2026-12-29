package dev.vishal.triptally.planner.model;

import java.util.Comparator;
import java.util.List;

import dev.vishal.triptally.catalog.model.TravelMode;

/**
 * The full door-to-door cost of a trip by one travel mode, or the reason that mode doesn't work.
 *
 * @param perPerson    each person's share; with children along, each adult's
 * @param perChild     the share of a child of 5 to 11, or 0 when there are none
 * @param perToddler   the same for a toddler of 2 to 4
 * @param perInfant    the same for an infant under 2
 * @param hoursOneWay door to door, including reaching the hub and the last mile
 * @param travelHours time on the train, bus or plane itself (for a cab, the whole drive)
 * @param overnight   the journey takes a night each way, so the hotel stay is shorter
 * @param rushed      it hardly leaves time there: one day between two nights of travel, two days of travel
 *                    around one night, or fewer days there than nights on the way
 * @param easierDays  how many days would make it comfortable, or 0 when it already is
 * @param easierNights the hotel nights of a trip that long, or 0 when there's none to offer
 * @param layovers    the flights of this option that have a stop; empty when all are direct
 * @param oneStop     cheaper flights with a stop, or null when there are none worth offering
 * @param priceChanges what the travel dates did to the prices; empty when no dates were picked
 * @param childNotes   the rules behind the children's prices; empty without children
 */
public record TravelOption(
        TravelMode mode,
        boolean available,
        String reason,
        int total,
        int perPerson,
        int perChild,
        int perToddler,
        int perInfant,
        double hoursOneWay,
        double travelHours,
        int nights,
        boolean overnight,
        boolean rushed,
        int easierDays,
        int easierNights,
        List<CostLine> lines,
        List<ItineraryDay> itinerary,
        List<PriceChange> priceChanges,
        List<OneStopOffer.Layover> layovers,
        OneStopOffer oneStop,
        List<ChildNote> childNotes
) {

    /** The cheapest first. A rushed way comes last: it saves hotel nights, which isn't a better price for the same trip. */
    public static final Comparator<TravelOption> BEST_VALUE =
            Comparator.comparing(TravelOption::rushed).thenComparingInt(TravelOption::total);

    public TravelOption withOneStop(OneStopOffer offer) {
        return new TravelOption(mode, available, reason, total, perPerson, perChild, perToddler, perInfant, hoursOneWay, travelHours, nights, overnight, rushed, easierDays, easierNights,
                lines, itinerary, priceChanges, layovers, offer, childNotes);
    }

    public static TravelOption unavailable(TravelMode mode, String reason, double hoursOneWay) {
        return new TravelOption(mode, false, reason, 0, 0, 0, 0, 0, hoursOneWay, 0, 0, false, false, 0, 0, List.of(), List.of(), List.of(), List.of(), null, List.of());
    }
}
