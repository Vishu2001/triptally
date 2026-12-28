package dev.vishal.triptally.planner.engine;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.Places;
import dev.vishal.triptally.catalog.model.SightDay;
import dev.vishal.triptally.planner.model.ItineraryDay;
import dev.vishal.triptally.planner.model.PlanEdits;
import dev.vishal.triptally.planner.model.PlanEdits.ExtraPlace;
import dev.vishal.triptally.planner.model.ItineraryDay.Type;

/**
 * Lays out the days: travel day(s) out, sightseeing days from the destination's list,
 * open days if the trip is longer than the list, travel day(s) back.
 * A trip with no hotel night has one day there, between the nights on the way. With one hotel night there's
 * no day between arriving and leaving, so the sightseeing goes on the day they arrive, if they're there by the morning.
 * The traveller's edits apply on top: removed stops drop out (and their share of the day's fee),
 * added places go on the day they picked, and an open day with places of its own becomes a sightseeing day.
 * (Later an LLM can rewrite these into richer text; the structure stays the same.)
 */
@Component
public class ItineraryBuilder {

    /** Leaving at 6 am, a journey this long gets there by 10 the next morning. */
    static final int BY_MORNING_HOURS = 28;

    /**
     * What the builder needs to know about the journey.
     *
     * @param fromName     the station, airport or bus stand they leave from, or null when the road trip starts at their door
     * @param travelNights nights spent travelling, each way
     */
    public record Journey(String modeLabel, String fromName, String toName, double hoursOneWay, int travelNights, int days) {

        boolean overnight() {
            return travelNights > 0;
        }

        /** They arrive and leave on the same day. */
        boolean oneDayThere() {
            return overnight() && days == 1 + 2 * travelNights;
        }

        /** One hotel night, and there by the morning: the day they arrive is the one for sightseeing. */
        boolean sightsOnArrival() {
            return overnight() && days == 2 + 2 * travelNights && hoursOneWay <= BY_MORNING_HOURS + 24 * (travelNights - 1);
        }

        String towardsStart() {
            return fromName == null ? "" : " for " + fromName;
        }
    }

    /**
     * The days, plus what the places in them cost per person.
     *
     * @param sightFeePerPerson the recommended places' tickets (before the travel style's multiplier)
     * @param extras            the traveller's own places, all of which made it into the days
     */
    public record Itinerary(List<ItineraryDay> days, double sightFeePerPerson, List<ExtraPlace> extras) {

        public int extrasFeePerPerson() {
            return extras.stream().mapToInt(ExtraPlace::feePerPerson).sum();
        }
    }

    static final String OPEN_DAY = "Open day";
    static final String OWN_DAY = "Your own day";

    private final Places places;

    public ItineraryBuilder(Places places) {
        this.places = places;
    }

    public Itinerary build(Destination dest, Journey j) {
        return build(dest, j, PlanEdits.NONE, 1);
    }

    /** @param feeMultiplier what the travel style does to our places' tickets; their own places cost what they said */
    public Itinerary build(Destination dest, Journey j, PlanEdits edits, double feeMultiplier) {
        double h = Math.round(j.hoursOneWay() * 2) / 2.0;
        String hours = (h == Math.floor(h) ? String.valueOf((int) h) : String.valueOf(h)) + "h";

        List<Draft> first = new ArrayList<>();
        if (j.overnight()) {
            first.add(new Draft("Depart for " + dest.name(), Type.TRAVEL, List.of(
                    "Leave home" + j.towardsStart(),
                    j.modeLabel() + " towards " + j.toName() + " (~" + hours + " door to door)",
                    "Night on the move: carry snacks, water & a power bank")));
            for (int i = 1; i < j.travelNights(); i++) {
                first.add(onTheWay(j, "to " + dest.name()));
            }
            if (j.oneDayThere()) {
                first.getLast().items.add("Reach " + j.toName() + " on day " + (1 + j.travelNights()) + ", with the day to look around");
            } else if (j.sightsOnArrival()) {
                first.getLast().items.add("Reach " + j.toName() + " on the morning of day " + (1 + j.travelNights()) + " and drop your bags at the hotel");
            } else {
                first.add(new Draft("Arrive in " + dest.name(), Type.TRAVEL, List.of(
                        "Reach " + j.toName() + " and transfer to your hotel", "Check in and rest", "Easy evening walk near the hotel")));
            }
        } else {
            first.add(new Draft("Travel to " + dest.name(), Type.TRAVEL, List.of(
                    "Leave home early" + j.towardsStart(),
                    j.modeLabel() + " to " + j.toName() + " (~" + hours + " door to door)",
                    "Check in, evening at leisure")));
        }

        int returnDays = j.travelNights() + (j.oneDayThere() ? 0 : 1);
        int sightDays = Math.max(0, j.days() - first.size() - returnDays);
        List<Draft> middle = new ArrayList<>();
        double fee = 0;
        int usedSights = 0;
        for (int i = 0; i < sightDays; i++) {
            if (i < dest.sights().size()) {
                SightDay sight = dest.sights().get(i);
                usedSights++;
                List<String> kept = sight.items().stream().filter(item -> !edits.skip().contains(item)).toList();
                // The day's fee covers its stops: dropping one of three stops drops a third of it.
                double dayFee = (double) sight.feePerPerson() * kept.size() / sight.items().size();
                fee += dayFee;
                Draft day = kept.isEmpty() ? openDay() : new Draft(sight.title(), Type.SIGHT, kept);
                day.tickets = dayFee * feeMultiplier;
                middle.add(day);
            } else {
                middle.add(openDay());
            }
        }

        List<Draft> last = new ArrayList<>();
        if (j.overnight()) {
            if (!j.oneDayThere()) {
                last.add(new Draft("Last morning & depart", Type.TRAVEL, List.of(
                        "Check out after breakfast", "Souvenir shopping", j.modeLabel() + " back home")));
            }
            for (int i = 1; i < j.travelNights(); i++) {
                last.add(onTheWay(j, "home"));
            }
            last.add(new Draft("Back home", Type.TRAVEL, j.fromName() == null ? List.of("Arrive home") : List.of("Arrive at " + j.fromName(), "Head home")));
            if (j.oneDayThere()) {
                last.getFirst().items.addFirst(j.modeLabel() + " back from " + j.toName() + ", through the night");
            }
        } else {
            List<String> items = new ArrayList<>(List.of("Check out after breakfast", j.modeLabel() + " back from " + j.toName(), "Home by night"));
            if (usedSights < dest.sights().size() && j.hoursOneWay() < TravelOptionCalculator.OVERNIGHT_HOURS) {
                // A short trip still gets one quick stop on the way out: the first that's left and isn't far away.
                Places.DestinationFacts facts = places.destinations().get(dest.key());
                dest.sights().stream().skip(usedSights).filter(day -> facts == null || !facts.farDays().contains(day.title()))
                        .flatMap(day -> day.items().stream()).filter(item -> !edits.skip().contains(item)).findFirst()
                        .ifPresent(stop -> items.add(1, "Quick morning stop: " + stop));
            }
            last.add(new Draft("Head home", Type.TRAVEL, items));
        }

        // The traveller's own places: on the day they picked, or squeezed into the last day if the trip has no free days.
        for (ExtraPlace place : edits.extras()) {
            if (middle.isEmpty()) {
                Draft home = last.getLast();
                home.items.add(Math.min(1, home.items.size()), "Quick stop: " + place.name());
                home.tickets += place.feePerPerson();
                continue;
            }
            Draft day = middle.get(Math.min(place.slot(), middle.size() - 1));
            if (day.type == Type.FREE) {
                day.title = OWN_DAY;
                day.type = Type.SIGHT;
                day.items.clear();
            }
            day.items.add(place.name());
            day.tickets += place.feePerPerson();
        }

        List<ItineraryDay> days = new ArrayList<>();
        for (List<Draft> part : List.of(first, middle, last)) {
            for (Draft d : part) {
                days.add(new ItineraryDay(days.size() + 1, d.title, d.type, List.copyOf(d.items), (int) Math.round(d.tickets)));
            }
        }
        return new Itinerary(days, fee, edits.extras());
    }

    /** A whole day of a journey that takes two nights or more. */
    private static Draft onTheWay(Journey j, String where) {
        return new Draft("On the way " + where, Type.TRAVEL, List.of("All day on the " + j.modeLabel().toLowerCase(), "Another night on the move"));
    }

    /** A day we have no recommendation for: the traveller can fill it with their own places. */
    private static Draft openDay() {
        return new Draft(OPEN_DAY, Type.FREE, List.of(
                "Add your own places to this day, and the budget updates",
                "Or take it slow: cafés, local markets, a favourite spot again"));
    }

    private static final class Draft {
        String title;
        Type type;
        final List<String> items;
        double tickets;

        Draft(String title, Type type, List<String> items) {
            this.title = title;
            this.type = type;
            this.items = new ArrayList<>(items);
        }
    }
}
