package dev.vishal.triptally.planner.engine;

import static dev.vishal.triptally.planner.engine.Money.inr;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.OptionalDouble;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.model.ComfortTier;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.LastMile;
import dev.vishal.triptally.catalog.model.LocalBudget;
import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.catalog.model.Vehicles;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.fares.model.Ticket;
import dev.vishal.triptally.fares.service.DatedFares;
import dev.vishal.triptally.planner.model.CostLine;
import dev.vishal.triptally.planner.model.Leg;
import dev.vishal.triptally.planner.model.OneStopOffer;
import dev.vishal.triptally.planner.model.Origin;
import dev.vishal.triptally.planner.model.Party;
import dev.vishal.triptally.planner.model.PerHead;
import dev.vishal.triptally.planner.model.PlanEdits;
import dev.vishal.triptally.planner.model.PriceChange;
import dev.vishal.triptally.planner.model.TrainFare;
import dev.vishal.triptally.planner.model.TravelOption;
import dev.vishal.triptally.planner.model.TripDates;
import dev.vishal.triptally.planner.model.TripQuery;

/**
 * Prices one trip by one travel mode, door to door and round trip:
 * home ↔ hub, the main journey, the last mile, meals on the way, hotel rooms, food,
 * local travel, entry fees and a small buffer.
 *
 * Without travel dates it uses the catalog's usual prices; with them, {@link DatePricing} adjusts
 * flights, buses and the hotel. A flight uses a recent fare for the exact day when there is one
 * ({@link DatedFares}, already fetched: nothing here waits on the internet).
 *
 * Deterministic on purpose: every rupee can be explained line by line. An AI layer may
 * write nicer itinerary text later, but it never makes up prices.
 */
@Component
public class TravelOptionCalculator {

    /** A journey this long (door to door) eats a night each way. */
    static final double OVERNIGHT_HOURS = 10;
    /** The longest journey that takes only one night: leave in the morning, arrive by the next evening. */
    static final double ONE_NIGHT_HOURS = 36;
    /** The last day counts until 11 pm when they set off at 6 am on the first: 17 hours more than the nights between. */
    static final int LAST_DAY_HOURS = 17;
    /** A short trip without a hotel night still has to leave this long at the place. */
    static final int LEAST_HOURS_THERE = 10;
    /** The same for two days of travelling with a night in between: some sleep, and a little time around it. */
    static final int LEAST_HOURS_WITH_NIGHT = 14;
    /** Each way: on a two-day trip, this much leaves no real day there. With less, the first and last day are mostly spent there. */
    static final double LONG_FOR_TWO_DAYS_HOURS = 5;
    /** The most days a trip can be planned for. */
    static final int LONGEST_TRIP_DAYS = 15;
    /** Time to reach the station/airport and wait there. */
    static final double HUB_BUFFER_HOURS = 1;
    static final double EXTRA_BED_FACTOR = 1.3;
    static final double BUFFER_RATE = 0.07;
    /** An extra bed costs 30% of the room, about 0.6 of what each of two adults pays for it. */
    private static final PerHead BED_SHARES = new PerHead(1, 0.6, 0, 0);
    static final String BUDGET_TIER = "budget";
    /** Below this rail distance a train isn't worth it (you're basically there). */
    static final int MIN_TRAIN_KM = 75;
    /** A flight with a stop fills a day. Only longer ones (door to door) need a night on the way. */
    static final double LONGEST_FLIGHT_DAY_HOURS = 14;
    /** Outstation cabs charge at least this much road, however short the trip. */
    static final int MIN_CAB_KM = 180;
    /** Ordinary buses between towns, per person: how backpackers reach a station or airport that isn't in theirs. */
    static final double LOCAL_BUS_BASE = 10;
    static final double LOCAL_BUS_PER_KM = 1.5;
    /** A "recent fare" outside this range of the usual one is more likely a mistake than a price. */
    static final double LEAST_BELIEVABLE = 0.4;
    static final double MOST_BELIEVABLE = 4;
    /** A stop on one flight has to save each person at least this much. */
    static final int MIN_STOP_SAVING = 300;

    private final CatalogRepository catalog;
    private final CheapestComboCalculator combos;
    private final ItineraryBuilder itineraries;
    private final TrainFareCalculator trainFares;
    private final LegFinder legs;
    private final DatePricing datePricing;
    private final DatedFares datedFares;
    private final ChildPricing children;
    private final RoomFinder rooms;

    public TravelOptionCalculator(CatalogRepository catalog, CheapestComboCalculator combos, ItineraryBuilder itineraries,
                                  TrainFareCalculator trainFares, LegFinder legs, DatePricing datePricing, DatedFares datedFares,
                                  ChildPricing children, RoomFinder rooms) {
        this.catalog = catalog;
        this.combos = combos;
        this.itineraries = itineraries;
        this.trainFares = trainFares;
        this.legs = legs;
        this.datePricing = datePricing;
        this.datedFares = datedFares;
        this.children = children;
        this.rooms = rooms;
    }

    private enum Direction { GOING, BACK }

    /** One flight or bus ride: its price against the usual one, its hours, and the stop it makes (null = direct, or no ticket known). */
    private record Ride(DatePricing.Factor price, double hours, Ticket stop) {

        String note(String direction) {
            return stop == null ? "" : " · 1 stop " + direction + ", " + duration(stop.layoverMinutes()) + " layover";
        }
    }

    /** One option for each way of travelling, also the ways that don't work. */
    public List<TravelOption> everyWay(TripQuery q) {
        return Arrays.stream(TravelMode.values()).map(mode -> calculate(q, mode)).toList();
    }

    public TravelOption calculate(TripQuery q, TravelMode mode) {
        Destination dest = q.destination();
        ComfortTier tier = q.tier();
        Party party = q.party();
        int n = q.people();

        LegFinder.Found found = legs.find(q.origin(), dest, mode);
        if (found.leg() == null) {
            return TravelOption.unavailable(mode, found.reason(), 0);
        }
        Leg leg = found.leg();
        boolean publicTransport = mode != TravelMode.CAB;
        boolean notOffered = switch (mode) {
            case TRAIN -> tier.trainClassCode() == null;
            case BUS, FLIGHT -> tier.travelClass(mode) == null || leg.fareFor(tier.key()) == null;
            case CAB -> false;
        };
        if (notOffered) {
            return TravelOption.unavailable(mode, "Not offered at " + tier.label() + " comfort", 0);
        }

        double mainHours = leg.hours();
        double hoursOneWay = doorToDoor(q.origin(), leg, mode);
        Nights split = nights(mode, hoursOneWay, q.days());
        if (split == null) {
            return TravelOption.unavailable(mode, "~%dh each way: needs at least %d days"
                    .formatted(Math.round(hoursOneWay), leastDays(mode, hoursOneWay)), hoursOneWay);
        }
        int travelNights = split.travelling();
        int nights = split.hotel();
        // Without a hotel night there's still one full day there, with its meals and getting around.
        int daysThere = Math.max(1, nights);

        boolean budget = BUDGET_TIER.equals(tier.key());
        Vehicles vehicles = catalog.vehicles();
        Bill bill = new Bill(party);
        long adultFare = 0;
        TripDates dates = q.dates();
        List<PriceChange> changes = new ArrayList<>();
        List<OneStopOffer.Layover> layovers = new ArrayList<>();

        // ---- Getting there & back (every leg × 2)
        if (!publicTransport) {
            int billedKm = leg.stored() ? leg.km() : Math.max(MIN_CAB_KM, leg.km());
            Combo fleet = combos.cheapest(n, vehicles.outstation().stream()
                    .map(v -> new SeatUnit(v.label(), v.capacity(), (v.perKm() * billedKm + v.allowance()) * tier.cabMultiplier()))
                    .toList());
            bill.split(CostLine.GETTING_THERE, "Road trip by cab, both ways",
                    fleet.description() + " · " + leg.km() + " km each way, picks you up at home"
                            + (billedKm > leg.km() ? " · cabs charge at least " + billedKm + " km" : ""), fleet.cost() * 2);
            if (dates != null) {
                changes.add(new PriceChange("Road trip", 0, "same rate per km all year"));
            }
        } else {
            int kmToHub = q.origin().distanceTo(leg.hubKey());
            String journey = mode.label() + ": " + leg.hubName() + " → " + leg.arrival();
            if (budget && q.origin().isDelhi()) {
                int metro = catalog.metroFarePerPerson();
                bill.add(CostLine.GETTING_THERE, "Home ↔ " + leg.hubName(), "Delhi Metro · " + party.times(PerHead.lapFree(metro)) + " each way",
                        PerHead.lapFree(metro * 2));
            } else if (budget && kmToHub > LegFinder.IN_TOWN_KM) {
                long fare = roundTo10(LOCAL_BUS_BASE + LOCAL_BUS_PER_KM * kmToHub);
                bill.add(CostLine.GETTING_THERE, "Home ↔ " + leg.hubName(),
                        "Local bus or train · " + party.times(PerHead.lapFree(fare)) + " each way · " + kmToHub + " km", PerHead.lapFree(fare * 2));
            } else {
                Combo ride = cityRide(n, kmToHub, tier);
                bill.split(CostLine.GETTING_THERE, "Home ↔ " + leg.hubName(), ride.description() + " · " + kmToHub + " km each way", ride.cost() * 2);
            }

            if (mode == TravelMode.TRAIN) {
                TrainFare fare = trainFares.fare(tier.trainClassCode(), leg.km());
                String distance = (leg.estimated() ? "~%,d km (estimated)" : "%,d km").formatted(leg.km());
                String breakdown = "fare = base " + inr(fare.baseFare()) + " + reservation " + inr(fare.reservation())
                        + " + superfast " + inr(fare.superfast()) + (fare.gst() > 0 ? " + GST " + inr(fare.gst()) : "");
                PerHead ticket = children.train(fare.total(), travelNights > 0);
                adultFare = fare.total();
                bill.add(CostLine.GETTING_THERE, journey,
                        fare.classLabel() + " · " + party.times(ticket) + " each way · " + distance + " · " + breakdown, ticket.times(2));
                if (dates != null) {
                    changes.add(new PriceChange("Train", 0, "fares are fixed by distance, whatever the date"));
                }
            } else if (dates != null) {
                // Leaving and coming back are two tickets on two days, so each has its own price.
                LocalDate backOn = dates.start().plusDays(q.days() - 1 - travelNights);
                int usual = leg.fareFor(tier.key());
                Ride out = ride(q, leg, Direction.GOING, dates.start(), usual);
                Ride back = ride(q, leg, Direction.BACK, backOn, usual);
                long fareOut = roundTo10(usual * out.price().value());
                long fareBack = roundTo10(usual * back.price().value());
                if (out.stop() != null) {
                    layovers.add(new OneStopOffer.Layover("going", out.stop().layoverMinutes()));
                }
                if (back.stop() != null) {
                    layovers.add(new OneStopOffer.Layover("coming back", back.stop().layoverMinutes()));
                }
                // The two tickets can take different times: show the longer of them.
                mainHours = Math.max(out.hours(), back.hours());
                hoursOneWay += mainHours - leg.hours();
                PerHead ticketOut = ticket(q, mode, fareOut);
                PerHead ticketBack = ticket(q, mode, fareBack);
                adultFare = Math.max(fareOut, fareBack);
                bill.add(CostLine.GETTING_THERE, journey,
                        tier.travelClass(mode) + " · " + party.times(ticketOut) + " going, "
                                + (party.hasChildren() ? party.times(ticketBack) : inr(fareBack)) + " coming back"
                                + out.note("going") + back.note("coming back")
                                + (layovers.isEmpty() ? about(leg) : ""),
                        ticketOut.plus(ticketBack));
                changes.add(new PriceChange(mode.label() + " there", out.price().percent(), out.price().reason()));
                changes.add(new PriceChange(mode.label() + " back", back.price().percent(), back.price().reason()));
            } else {
                int fare = leg.fareFor(tier.key());
                PerHead ticket = ticket(q, mode, fare);
                adultFare = fare;
                bill.add(CostLine.GETTING_THERE, journey,
                        tier.travelClass(mode) + " · " + party.times(ticket) + " each way" + about(leg), ticket.times(2));
            }

            LastMile lm = leg.lastMile();
            if (budget) {
                bill.add(CostLine.GETTING_THERE, lm.label(),
                        "Shared taxi / bus · " + party.times(PerHead.lapFree(lm.sharedFarePerPerson())) + " each way",
                        PerHead.lapFree(lm.sharedFarePerPerson() * 2));
            } else {
                Combo ride = cityRide(n, lm.km(), tier);
                bill.split(CostLine.GETTING_THERE, lm.label(), ride.description() + " · " + lm.km() + " km each way", ride.cost() * 2);
            }
        }
        int mealsEachWay = Math.max(1, (int) Math.ceil(hoursOneWay / 6));
        bill.add(CostLine.GETTING_THERE, "Meals & snacks on the way",
                mealsEachWay + " meal(s) each way · "
                        + (party.hasChildren() ? party.times(PerHead.meals(tier.travelMeal())) : inr(tier.travelMeal()) + " per person"),
                PerHead.meals(tier.travelMeal()).times(mealsEachWay * 2));

        // ---- Stay
        if (nights > 0) {
            int rate = dest.hotelRate(tier.key());
            Combo beds = beds(party, rate, tier.allowsExtraBed());
            double perNight = beds.cost();
            String average = "";
            if (dates != null) {
                DatePricing.Factor stay = datePricing.hotel(dates.start().plusDays(travelNights), nights, dest.bestMonths(), q.origin().state());
                perNight = roundTo10(perNight * stay.value());
                average = " on average";
                changes.add(new PriceChange("Hotel", stay.percent(), stay.reason()));
            }
            bill.split(CostLine.STAY, tier.hotelLabel(),
                    beds.description() + " · " + nights + " night(s) × " + inr(perNight) + "/night" + average, perNight * nights, BED_SHARES);
        }

        // ---- Food
        long foodPerPerson = Math.round(tier.foodPerDay() * dest.foodMultiplier() / 50.0) * 50;
        bill.add(CostLine.FOOD, "Meals at the destination",
                party.hasChildren() ? party.times(PerHead.meals(foodPerPerson)) + " per day × " + daysThere + " day(s)"
                        : n + " people × " + daysThere + " day(s) × " + inr(foodPerPerson) + " per day",
                PerHead.meals(foodPerPerson).times(daysThere));

        // ---- Local travel
        if (budget) {
            LocalBudget lb = dest.localBudget();
            if (lb.isPerPerson()) {
                bill.add(CostLine.LOCAL_TRAVEL, lb.label(),
                        party.times(PerHead.lapFree(lb.perPerson())) + " per day × " + daysThere + " day(s)", PerHead.lapFree(lb.perPerson()).times(daysThere));
            } else {
                Combo c = combos.cheapest(n, List.of(new SeatUnit(lb.label(), lb.capacity(), lb.perDay())));
                bill.split(CostLine.LOCAL_TRAVEL, "Getting around", c.description() + " · " + daysThere + " day(s)", c.cost() * daysThere);
            }
        } else {
            Combo c = combos.cheapest(n, vehicles.localDay().stream()
                    .map(v -> new SeatUnit(v.label(), v.capacity(), v.perDay() * tier.cabMultiplier()))
                    .toList());
            bill.split(CostLine.LOCAL_TRAVEL, "Cab with driver for sightseeing", c.description() + " · " + daysThere + " day(s)", c.cost() * daysThere);
        }

        // ---- Itinerary + sightseeing fees for the places it includes
        ItineraryBuilder.Itinerary itinerary = itineraries.build(dest, new ItineraryBuilder.Journey(
                mode.label(), publicTransport ? leg.hubName() : null, leg.arrival(),
                hoursOneWay, travelNights, q.days()), q.edits(), tier.feeMultiplier());
        double feePerPerson = Math.round(itinerary.sightFeePerPerson() * tier.feeMultiplier());
        if (feePerPerson > 0) {
            bill.add(CostLine.SIGHTSEEING, "Entry tickets & activities",
                    party.times(PerHead.entry(feePerPerson)) + " for the places in your plan", PerHead.entry(feePerPerson));
        }
        int ownFee = itinerary.extrasFeePerPerson();
        if (ownFee > 0) {
            String names = itinerary.extras().stream().filter(p -> p.feePerPerson() > 0).map(PlanEdits.ExtraPlace::name)
                    .collect(java.util.stream.Collectors.joining(", "));
            bill.add(CostLine.SIGHTSEEING, "Your own places", party.times(PerHead.entry(ownFee)) + " · " + names, PerHead.entry(ownFee));
        }

        // ---- Buffer
        bill.addBuffer("Tips, water & small extras", "7% safety margin");

        int total = bill.total();
        int easierDays = easierDays(q, mode, hoursOneWay, split.rushed());
        int easierNights = easierDays == 0 ? 0 : nights(mode, hoursOneWay, easierDays).hotel();
        return new TravelOption(mode, true, null, total,
                party.hasChildren() ? (int) Math.round(bill.shares.adult()) : Math.round((float) total / n), bill.perChild(), bill.perToddler(), bill.perInfant(), hoursOneWay, mainHours, nights, travelNights > 0,
                split.rushed(), easierDays, easierNights,
                List.copyOf(bill.lines), itinerary.days(), List.copyOf(changes), List.copyOf(layovers), null,
                children.notes(q, mode, adultFare, travelNights > 0));
    }

    /** How long the way there takes, door to door; empty when it can't be done this way. Much less work than pricing it. */
    OptionalDouble hoursOneWay(Origin origin, Destination dest, TravelMode mode) {
        Leg leg = legs.find(origin, dest, mode).leg();
        return leg == null ? OptionalDouble.empty() : OptionalDouble.of(doorToDoor(origin, leg, mode));
    }

    private static double doorToDoor(Origin origin, Leg leg, TravelMode mode) {
        if (mode == TravelMode.CAB) {
            return leg.hours();
        }
        // Delhi's own distances are all in town.
        double hoursToHub = origin.isDelhi() ? 0 : LegFinder.hoursToHub(origin.distanceTo(leg.hubKey()));
        return HUB_BUFFER_HOURS + hoursToHub + leg.hours() + leg.lastMile().hours();
    }

    private PerHead ticket(TripQuery q, TravelMode mode, long fare) {
        return mode == TravelMode.FLIGHT ? children.flight(q, fare) : children.bus(q, fare);
    }

    private Combo beds(Party party, int rate, boolean extraBeds) {
        if (party.hasChildren()) {
            return rooms.cheapest(party, rate, EXTRA_BED_FACTOR, extraBeds);
        }
        List<SeatUnit> roomTypes = new ArrayList<>(List.of(new SeatUnit("double room", 2, rate)));
        if (extraBeds) {
            roomTypes.add(new SeatUnit("room with extra bed (3 people)", 3, rate * EXTRA_BED_FACTOR));
        }
        return combos.cheapest(party.people(), roomTypes);
    }

    /** What a worked-out bus or flight has to say about itself. The hand-checked ones from Delhi need nothing. */
    private static String about(Leg leg) {
        if (leg.stored()) {
            return "";
        }
        if (leg.flight() == null) {
            return " · estimated fare: check that a bus runs on your day";
        }
        if (leg.stops() == 0) {
            return leg.estimated() ? " · direct, estimated fare" : " · direct";
        }
        return leg.estimated() ? " · estimated fare, may have a stop" : " · usually 1 stop";
    }

    static int travelNights(TravelMode mode, double hoursOneWay) {
        return mode == TravelMode.FLIGHT && hoursOneWay <= LONGEST_FLIGHT_DAY_HOURS ? 0 : travelNights(hoursOneWay);
    }

    /**
     * How a trip's nights are spent.
     *
     * @param travelling nights on the way, each way
     * @param hotel      nights at the place; 0 when they arrive and leave on the same day
     * @param rushed     it only fits by giving up the usual nights at the place, or by spending more nights on the way than days there
     */
    record Nights(int travelling, int hotel, boolean rushed) {
    }

    /** Null when the travelling leaves no real time there. */
    static Nights nights(TravelMode mode, double hoursOneWay, int days) {
        int travelling = travelNights(mode, hoursOneWay);
        int hotel = days - 1 - 2 * travelling;
        double hoursThere = 24 * (days - 1) + LAST_DAY_HOURS - 2 * hoursOneWay;
        if (hotel >= 1) {
            // From far away: fewer days there than nights on the way, or less time there than one way takes.
            return new Nights(travelling, hotel, days < 4 * travelling || hoursThere < hoursOneWay);
        }
        if (hotel == 0 && hoursThere >= LEAST_HOURS_THERE) {
            return new Nights(travelling, 0, true);
        }
        // Two days: travel by day both ways, and sleep there in between.
        return days == 2 && hoursThere >= LEAST_HOURS_WITH_NIGHT ? new Nights(0, 1, true) : null;
    }

    /** The shortest trip this journey leaves any time for, rushed or not. */
    static int leastDays(TravelMode mode, double hoursOneWay) {
        int days = 2;
        while (nights(mode, hoursOneWay, days) == null) {
            days++;
        }
        return days;
    }

    /** With fewer days than this the place is rushed. One that's close by land needs a day less: hardly any is lost on the way. */
    static int minDays(Destination dest, TravelMode mode, double hoursOneWay) {
        return dest.minDays() - (mode != TravelMode.FLIGHT && hoursOneWay < LONG_FOR_TWO_DAYS_HOURS ? 1 : 0);
    }

    /** How many days would make this trip comfortable, or 0 when it already is. */
    private static int easierDays(TripQuery q, TravelMode mode, double hoursOneWay, boolean rushed) {
        int easier = Math.max(minDays(q.destination(), mode, hoursOneWay), daysToBeThere(hoursOneWay));
        if (rushed) {
            easier = Math.max(easier, 4 * travelNights(mode, hoursOneWay));
        }
        if (q.days() == 2 && hoursOneWay >= LONG_FOR_TWO_DAYS_HOURS) {
            easier = Math.max(easier, 3);
        }
        easier = Math.min(easier, LONGEST_TRIP_DAYS);
        return easier > q.days() ? easier : 0;
    }

    /** The shortest trip with as much time at the place as on the way. */
    static int daysToBeThere(double hoursOneWay) {
        return 1 + (int) Math.ceil((4 * hoursOneWay - LAST_DAY_HOURS) / 24);
    }

    /** Nights spent travelling, each way: one up to {@link #ONE_NIGHT_HOURS}, and one more for every day after that. */
    static int travelNights(double hoursOneWay) {
        if (hoursOneWay < OVERNIGHT_HOURS) {
            return 0;
        }
        return 1 + (int) Math.ceil(Math.max(0, hoursOneWay - ONE_NIGHT_HOURS) / 24);
    }

    private Ride ride(TripQuery q, Leg leg, Direction direction, LocalDate day, int usual) {
        if (leg.flight() == null) {
            return new Ride(datePricing.bus(day, q.origin().state()), leg.hours(), null);
        }
        String from = direction == Direction.GOING ? leg.flight().from() : leg.flight().to();
        String to = direction == Direction.GOING ? leg.flight().to() : leg.flight().from();
        Optional<Ticket> direct = datedFares.on(from, to, day);
        Optional<Ticket> stop = datedFares.oneStopOn(from, to, day);
        Optional<DatePricing.Factor> directFare = direct.flatMap(t -> recent(t, leg, "recent fares for this day"));
        Optional<DatePricing.Factor> stopFare = stop.flatMap(t -> recent(t, leg, "recent fares for this day, with 1 stop"));
        if (directFare.isPresent()) {
            // Only against a real direct fare for the same day: a saving on a guess isn't a saving.
            if (q.oneStop() && stopFare.filter(f -> usual * (directFare.get().value() - f.value()) >= MIN_STOP_SAVING).isPresent()) {
                return new Ride(stopFare.get(), Math.max(leg.hours(), stop.get().totalMinutes() / 60.0), stop.get());
            }
            return new Ride(directFare.get(), leg.stops() == 0 ? leg.hours() : direct.get().totalMinutes() / 60.0, null);
        }
        if (leg.stops() > 0 && stopFare.isPresent()) {
            return new Ride(stopFare.get(), stop.get().totalMinutes() / 60.0, stop.get());
        }
        return new Ride(datePricing.flight(day, q.dates().today(), q.origin().state()), leg.hours(), null);
    }

    /** Recent fares are for the cheapest seat; dearer travel styles move by the same share. */
    private static Optional<DatePricing.Factor> recent(Ticket ticket, Leg leg, String reason) {
        double share = (double) ticket.price() / leg.lowestFare();
        return share < LEAST_BELIEVABLE || share > MOST_BELIEVABLE
                ? Optional.empty() : Optional.of(new DatePricing.Factor(share, List.of(reason)));
    }

    /** "2h 05m", or "50m". */
    private static String duration(int minutes) {
        return minutes < 60 ? minutes + "m" : "%dh %02dm".formatted(minutes / 60, minutes % 60);
    }

    /** An adjusted price is an estimate: ₹5,370, not ₹5,367. */
    private static long roundTo10(double amount) {
        return Math.round(amount / 10) * 10;
    }

    private Combo cityRide(int people, int km, ComfortTier tier) {
        return combos.cheapest(people, catalog.vehicles().city().stream()
                .map(v -> new SeatUnit(v.label(), v.capacity(), Math.max(v.minFare(), v.perKm() * km) * tier.cabMultiplier()))
                .toList());
    }

    /** Collects the cost lines, rounding each to whole rupees, and keeps count of each age group's share. */
    private static final class Bill {
        private final Party party;
        private final List<CostLine> lines = new ArrayList<>();
        private PerHead shares = PerHead.same(0);

        Bill(Party party) {
            this.party = party;
        }

        /** Something each person pays for. */
        void add(String group, String label, String detail, PerHead each) {
            lines.add(new CostLine(group, label, detail, (int) Math.round(party.total(each))));
            shares = shares.plus(each);
        }

        /** Something everyone shares equally, like a cab. */
        void split(String group, String label, String detail, double amount) {
            split(group, label, detail, amount, PerHead.same(1));
        }

        void split(String group, String label, String detail, double amount, PerHead parts) {
            lines.add(new CostLine(group, label, detail, (int) Math.round(amount)));
            shares = shares.plus(parts.times(amount / party.total(parts)));
        }

        void addBuffer(String label, String detail) {
            lines.add(new CostLine(CostLine.BUFFER, label, detail, (int) Math.round(total() * BUFFER_RATE)));
            shares = shares.times(1 + BUFFER_RATE);
        }

        int perChild() {
            return party.children() == 0 ? 0 : (int) Math.round(shares.child());
        }

        int perToddler() {
            return party.toddlers() == 0 ? 0 : (int) Math.round(shares.toddler());
        }

        int perInfant() {
            return party.infants() == 0 ? 0 : (int) Math.round(shares.infant());
        }

        int total() {
            return lines.stream().mapToInt(CostLine::amount).sum();
        }
    }
}
