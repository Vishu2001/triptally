package dev.vishal.triptally.planner.engine;

import static dev.vishal.triptally.planner.engine.Money.inr;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.model.ChildFares;
import dev.vishal.triptally.catalog.model.ChildFares.StateBus;
import dev.vishal.triptally.catalog.model.Places;
import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.planner.model.ChildNote;
import dev.vishal.triptally.planner.model.Party;
import dev.vishal.triptally.planner.model.PerHead;
import dev.vishal.triptally.planner.model.TripQuery;

/**
 * What each age pays for one ticket, and the rules to show beside it. Where a rule depends on the
 * company or on the family's choice, the plan counts the dearer one and the note says how to pay less.
 */
@Component
public class ChildPricing {

    private final ChildFares fares;
    private final Places places;

    public ChildPricing(ChildFares fares, Places places) {
        this.fares = fares;
        this.places = places;
    }

    /** Full fare gets a child a berth of their own, half fare shares a parent's: fine by day, not for a whole night. */
    public PerHead train(int fare, boolean overnight) {
        PerHead ticket = PerHead.lapFree(fare);
        return overnight ? ticket : ticket.withChild(halfTrainFare(fare));
    }

    /** From 2 years old everyone needs a seat. Each adult can hold one infant; with more than that, count seats. */
    public PerHead flight(TripQuery q, long fare) {
        PerHead ticket = PerHead.same(fare);
        return q.party().infants() <= q.party().adults() ? ticket.withInfant(Math.min(fare, lapFare(q))) : ticket;
    }

    public PerHead bus(TripQuery q, long fare) {
        PerHead ticket = PerHead.lapFree(fare);
        return halfFareBus(q).map(b -> ticket.withChild(Math.round(fare * b.ordinaryShare()))).orElse(ticket);
    }

    /** @param fare one adult's ticket, one way (not used for a cab) */
    public List<ChildNote> notes(TripQuery q, TravelMode mode, long fare, boolean overnight) {
        Party party = q.party();
        if (!party.hasChildren()) {
            return List.of();
        }
        List<ChildNote> notes = new ArrayList<>();
        switch (mode) {
            case TRAIN -> trainNotes(notes, party, fare, overnight);
            case FLIGHT -> flightNotes(notes, q);
            case BUS -> busNotes(notes, q, fare);
            case CAB -> notes.add(ChildNote.of("Every child has a seat in the cab, the little ones too."));
        }
        if (party.children() > 0) {
            notes.add(ChildNote.of("Hotels: this plan counts a bed or mattress for ages 5 to 11. Some hotels let them share yours free, so ask."));
        }
        if (party.underFive() > 0) {
            notes.add(ChildNote.of("Hotels: one child under 5 per room usually shares your bed free."));
        }
        notes.add(ChildNote.of("Meals: this plan counts half for ages 5 to 11 and a quarter under 5."));
        notes.add(ChildNote.of("Entry tickets: this plan counts half for ages 5 to 11 and nothing under 5. Many monuments, like the Taj Mahal, are free up to 14.",
                fares.sources().get("monuments")));
        return List.copyOf(notes);
    }

    private void trainNotes(List<ChildNote> notes, Party party, long fare, boolean overnight) {
        ChildFares.Source source = fares.sources().get("train");
        if (party.children() > 0) {
            String half = inr(halfTrainFare(fare));
            notes.add(ChildNote.of(overnight
                    ? "Ages 5 to 11 get their own berth here, at full fare. Sharing yours costs half: %s each way instead of %s.".formatted(half, inr(fare))
                    : "Ages 5 to 11 pay half and share your berth: %s each way. Their own berth costs full fare.".formatted(half), source));
        }
        if (party.underFive() > 0) {
            notes.add(ChildNote.of("Under 5 travels free, sharing your berth.", source));
        }
    }

    private void flightNotes(List<ChildNote> notes, TripQuery q) {
        Party party = q.party();
        ChildFares.Source source = fares.sources().get("childFlight");
        if (party.children() + party.toddlers() > 0) {
            notes.add(ChildNote.of("From age 2 every child needs a seat, so this plan counts the adult fare. Air India takes up to 25% off for ages 2 to 11.", source));
        }
        if (party.infants() > 0) {
            notes.add(ChildNote.of(party.infants() <= party.adults()
                    ? "Under 2 flies on your lap for about %s a flight. Carry the birth certificate.".formatted(inr(lapFare(q)))
                    : "Each adult can hold one infant, so this plan counts a seat for every one.", source));
        }
    }

    private void busNotes(List<ChildNote> notes, TripQuery q, long fare) {
        Party party = q.party();
        Optional<StateBus> counted = halfFareBus(q);
        ChildFares.Source privateBus = fares.sources().get("privateBus");
        if (party.children() > 0) {
            if (counted.isEmpty()) {
                notes.add(ChildNote.of("Private buses sell a full seat from age 5, so this plan counts the adult fare.", privateBus));
            }
            for (StateBus bus : operators(q)) {
                double share = isBudget(q) ? bus.ordinaryShare() : bus.acShare();
                String childFare = inr(Math.round(fare * share));
                String price = counted.filter(bus::equals).isPresent() ? " This plan counts %s each way.".formatted(childFare)
                        : share < 1 ? " That's about %s each way instead of %s.".formatted(childFare, inr(fare)) : "";
                notes.add(ChildNote.of("%s buses (%s): %s.%s".formatted(bus.operator(), bus.state(), bus.rule(), price),
                        new ChildFares.Source(bus.reported() ? "News report" : bus.operator(), bus.url())));
            }
        }
        if (party.underFive() > 0) {
            notes.add(ChildNote.of("Under 5 rides free on your lap. On a sleeper bus, one small child can share your berth.", privateBus));
        }
    }

    /** Ordinary buses are mostly the state's own, so its rule is the price. AC ones are mostly private. */
    private Optional<StateBus> halfFareBus(TripQuery q) {
        return isBudget(q) ? operators(q).stream().filter(b -> !b.reported()).findFirst() : Optional.empty();
    }

    private List<StateBus> operators(TripQuery q) {
        String from = q.origin().isDelhi() ? null : places.cities().get(q.origin().city().key()).state();
        return fares.busesBetween(from, q.destination().state());
    }

    private int lapFare(TripQuery q) {
        boolean business = q.tier().travelClass(TravelMode.FLIGHT).startsWith("Business");
        return business ? fares.lapFlight().business() : fares.lapFlight().economy();
    }

    private static boolean isBudget(TripQuery q) {
        return TravelOptionCalculator.BUDGET_TIER.equals(q.tier().key());
    }

    /** Rounded up to ₹5, like every train fare. */
    private static long halfTrainFare(long fare) {
        return (long) Math.ceil(fare / 2.0 / 5) * 5;
    }
}
