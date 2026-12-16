package dev.vishal.triptally.planner.model;

import java.util.List;

import dev.vishal.triptally.catalog.model.TravelMode;

/**
 * The full door-to-door cost of a trip by one travel mode, or the reason that mode doesn't work.
 *
 * @param hoursOneWay door to door, including reaching the hub and the last mile
 * @param travelHours time on the train, bus or plane itself (for a cab, the whole drive)
 * @param overnight   the journey takes a night each way, so the hotel stay is shorter
 * @param layovers    the flights of this option that have a stop; empty when all are direct
 * @param oneStop     cheaper flights with a stop, or null when there are none worth offering
 * @param priceChanges what the travel dates did to the prices; empty when no dates were picked
 */
public record TravelOption(
        TravelMode mode,
        boolean available,
        String reason,
        int total,
        int perPerson,
        double hoursOneWay,
        double travelHours,
        int nights,
        boolean overnight,
        List<CostLine> lines,
        List<ItineraryDay> itinerary,
        List<PriceChange> priceChanges,
        List<OneStopOffer.Layover> layovers,
        OneStopOffer oneStop
) {

    public TravelOption withOneStop(OneStopOffer offer) {
        return new TravelOption(mode, available, reason, total, perPerson, hoursOneWay, travelHours, nights, overnight,
                lines, itinerary, priceChanges, layovers, offer);
    }

    public static TravelOption unavailable(TravelMode mode, String reason, double hoursOneWay) {
        return new TravelOption(mode, false, reason, 0, 0, hoursOneWay, 0, 0, false, List.of(), List.of(), List.of(), List.of(), null);
    }
}
