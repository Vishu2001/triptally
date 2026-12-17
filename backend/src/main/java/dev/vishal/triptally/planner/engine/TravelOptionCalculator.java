package dev.vishal.triptally.planner.engine;

import static dev.vishal.triptally.planner.engine.Money.inr;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.model.ComfortTier;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.Hub;
import dev.vishal.triptally.catalog.model.LastMile;
import dev.vishal.triptally.catalog.model.LocalBudget;
import dev.vishal.triptally.catalog.model.Route;
import dev.vishal.triptally.catalog.model.Station;
import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.catalog.model.Vehicles;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.fares.model.Ticket;
import dev.vishal.triptally.fares.service.DatedFares;
import dev.vishal.triptally.fares.service.DatedFares.Direction;
import dev.vishal.triptally.planner.model.CostLine;
import dev.vishal.triptally.planner.model.OneStopOffer;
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
    /** Time to reach the station/airport and wait there. */
    static final double HUB_BUFFER_HOURS = 1;
    static final double EXTRA_BED_FACTOR = 1.3;
    static final double BUFFER_RATE = 0.07;
    static final String BUDGET_TIER = "budget";
    /** Below this rail distance a train isn't worth it (you're basically there). */
    static final int MIN_TRAIN_KM = 75;
    /** Average Mail/Express speed including stops, for journeys without a known timing. */
    static final double AVG_TRAIN_KMPH = 55;
    /** A "recent fare" outside this range of the usual one is more likely a mistake than a price. */
    static final double LEAST_BELIEVABLE = 0.4;
    static final double MOST_BELIEVABLE = 4;
    /** A stop on one flight has to save each person at least this much. */
    static final int MIN_STOP_SAVING = 300;

    private final CatalogRepository catalog;
    private final CheapestComboCalculator combos;
    private final ItineraryBuilder itineraries;
    private final TrainFareCalculator trainFares;
    private final DistanceCalculator distances;
    private final DatePricing datePricing;
    private final DatedFares datedFares;

    public TravelOptionCalculator(CatalogRepository catalog, CheapestComboCalculator combos, ItineraryBuilder itineraries,
                                  TrainFareCalculator trainFares, DistanceCalculator distances, DatePricing datePricing, DatedFares datedFares) {
        this.catalog = catalog;
        this.combos = combos;
        this.itineraries = itineraries;
        this.trainFares = trainFares;
        this.distances = distances;
        this.datePricing = datePricing;
        this.datedFares = datedFares;
    }

    /** Where the main journey leaves from: a Delhi hub, or another city's main station. */
    private record Departure(String key, String name) {
    }

    /** A train journey: where from, how far by rail, whether that distance is estimated, and how long. */
    private record TrainLeg(Departure from, int railKm, boolean estimated, double hours) {
    }

    /** One flight or bus ride: its price against the usual one, and the stop it makes (null = direct). */
    private record Ride(DatePricing.Factor price, Ticket stop) {

        String note(String direction) {
            return stop == null ? "" : " · 1 stop " + direction + ", " + duration(stop.layoverMinutes()) + " layover";
        }
    }

    public TravelOption calculate(TripQuery q, TravelMode mode) {
        Destination dest = q.destination();
        ComfortTier tier = q.tier();
        int n = q.people();

        if (!q.origin().isDelhi() && mode != TravelMode.TRAIN) {
            return TravelOption.unavailable(mode, "Coming soon from " + q.origin().city().name() + ": trains only for now", 0);
        }
        Optional<Route> maybeRoute = dest.route(mode);
        if (maybeRoute.isEmpty()) {
            return TravelOption.unavailable(mode, "No practical " + mode.label().toLowerCase() + " route to " + dest.name(), 0);
        }
        Route route = maybeRoute.get();
        boolean publicTransport = mode != TravelMode.CAB;
        TrainLeg train = null;
        if (mode == TravelMode.TRAIN) {
            if (tier.trainClassCode() == null) {
                return TravelOption.unavailable(mode, "Not offered at " + tier.label() + " comfort", 0);
            }
            train = trainLeg(q, route);
            if (train.railKm() < MIN_TRAIN_KM) {
                return TravelOption.unavailable(mode, "You're already close to " + route.arrival() + ": no train needed", 0);
            }
        } else if (publicTransport && (tier.travelClass(mode) == null || route.fareFor(tier.key()) == null)) {
            return TravelOption.unavailable(mode, "Not offered at " + tier.label() + " comfort", 0);
        }

        double mainHours = train != null ? train.hours() : route.hours();
        double hoursOneWay = publicTransport ? HUB_BUFFER_HOURS + mainHours + route.lastMile().hours() : route.hours();
        int travelNights = travelNights(hoursOneWay);
        int nights = q.days() - 1 - 2 * travelNights;
        if (nights < 1) {
            return TravelOption.unavailable(mode, "~%dh each way: needs at least %d days"
                    .formatted(Math.round(hoursOneWay), 2 + 2 * travelNights), hoursOneWay);
        }

        boolean budget = BUDGET_TIER.equals(tier.key());
        Vehicles vehicles = catalog.vehicles();
        Bill bill = new Bill();
        TripDates dates = q.dates();
        List<PriceChange> changes = new ArrayList<>();
        List<OneStopOffer.Layover> layovers = new ArrayList<>();
        Departure departure = null;

        // ---- Getting there & back (every leg × 2)
        if (!publicTransport) {
            Combo fleet = combos.cheapest(n, vehicles.outstation().stream()
                    .map(v -> new SeatUnit(v.label(), v.capacity(), (v.perKm() * route.km() + v.allowance()) * tier.cabMultiplier()))
                    .toList());
            bill.add(CostLine.GETTING_THERE, "Road trip by cab, both ways",
                    fleet.description() + " · " + route.km() + " km each way, picks you up at home", fleet.cost() * 2);
            if (dates != null) {
                changes.add(new PriceChange("Road trip", 0, "same rate per km all year"));
            }
        } else {
            departure = train != null ? train.from() : delhiHub(route.hub());
            int kmToHub = q.origin().distanceTo(departure.key());
            if (budget && q.origin().isDelhi()) {
                int metro = catalog.metroFarePerPerson();
                bill.add(CostLine.GETTING_THERE, "Home ↔ " + departure.name(), "Delhi Metro · " + n + " × " + inr(metro) + " each way", metro * n * 2);
            } else {
                Combo ride = cityRide(n, kmToHub, tier);
                bill.add(CostLine.GETTING_THERE, "Home ↔ " + departure.name(), ride.description() + " · " + kmToHub + " km each way", ride.cost() * 2);
            }

            if (train != null) {
                TrainFare fare = trainFares.fare(tier.trainClassCode(), train.railKm());
                String distance = (train.estimated() ? "~%,d km (estimated)" : "%,d km").formatted(train.railKm());
                String breakdown = "fare = base " + inr(fare.baseFare()) + " + reservation " + inr(fare.reservation())
                        + " + superfast " + inr(fare.superfast()) + (fare.gst() > 0 ? " + GST " + inr(fare.gst()) : "");
                bill.add(CostLine.GETTING_THERE, mode.label() + ": " + departure.name() + " → " + route.arrival(),
                        fare.classLabel() + " · " + n + " × " + inr(fare.total()) + " each way · " + distance + " · " + breakdown,
                        fare.total() * n * 2);
                if (dates != null) {
                    changes.add(new PriceChange("Train", 0, "fares are fixed by distance, whatever the date"));
                }
            } else if (dates != null) {
                // Leaving and coming back are two tickets on two days, so each has its own price.
                LocalDate backOn = dates.start().plusDays(q.days() - 1 - travelNights);
                int usual = route.fareFor(tier.key());
                Ride out = ride(q, mode, Direction.GOING, dates.start(), route, usual);
                Ride back = ride(q, mode, Direction.BACK, backOn, route, usual);
                long fareOut = roundTo10(usual * out.price().value());
                long fareBack = roundTo10(usual * back.price().value());
                // A stop makes the journey longer: show the longer of the two.
                double flown = mainHours;
                if (out.stop() != null) {
                    layovers.add(new OneStopOffer.Layover("going", out.stop().layoverMinutes()));
                    mainHours = Math.max(mainHours, out.stop().totalMinutes() / 60.0);
                }
                if (back.stop() != null) {
                    layovers.add(new OneStopOffer.Layover("coming back", back.stop().layoverMinutes()));
                    mainHours = Math.max(mainHours, back.stop().totalMinutes() / 60.0);
                }
                hoursOneWay += mainHours - flown;
                bill.add(CostLine.GETTING_THERE, mode.label() + ": " + departure.name() + " → " + route.arrival(),
                        tier.travelClass(mode) + " · " + n + " × " + inr(fareOut) + " going, " + inr(fareBack) + " coming back"
                                + out.note("going") + back.note("coming back"),
                        (double) (fareOut + fareBack) * n);
                changes.add(new PriceChange(mode.label() + " there", out.price().percent(), out.price().reason()));
                changes.add(new PriceChange(mode.label() + " back", back.price().percent(), back.price().reason()));
            } else {
                int fare = route.fareFor(tier.key());
                bill.add(CostLine.GETTING_THERE, mode.label() + ": " + departure.name() + " → " + route.arrival(),
                        tier.travelClass(mode) + " · " + n + " × " + inr(fare) + " each way", fare * n * 2);
            }

            LastMile lm = route.lastMile();
            if (budget) {
                bill.add(CostLine.GETTING_THERE, lm.label(),
                        "Shared taxi / bus · " + n + " × " + inr(lm.sharedFarePerPerson()) + " each way", lm.sharedFarePerPerson() * n * 2);
            } else {
                Combo ride = cityRide(n, lm.km(), tier);
                bill.add(CostLine.GETTING_THERE, lm.label(), ride.description() + " · " + lm.km() + " km each way", ride.cost() * 2);
            }
        }
        int mealsEachWay = Math.max(1, (int) Math.ceil(hoursOneWay / 6));
        bill.add(CostLine.GETTING_THERE, "Meals & snacks on the way",
                mealsEachWay + " meal(s) each way · " + inr(tier.travelMeal()) + " per person", mealsEachWay * tier.travelMeal() * n * 2);

        // ---- Stay
        int rate = dest.hotelRate(tier.key());
        List<SeatUnit> roomTypes = new ArrayList<>(List.of(new SeatUnit("double room", 2, rate)));
        if (tier.allowsExtraBed()) {
            roomTypes.add(new SeatUnit("room with extra bed (3 people)", 3, rate * EXTRA_BED_FACTOR));
        }
        Combo rooms = combos.cheapest(n, roomTypes);
        double perNight = rooms.cost();
        String average = "";
        if (dates != null) {
            DatePricing.Factor stay = datePricing.hotel(dates.start().plusDays(travelNights), nights, dest.bestMonths());
            perNight = roundTo10(perNight * stay.value());
            average = " on average";
            changes.add(new PriceChange("Hotel", stay.percent(), stay.reason()));
        }
        bill.add(CostLine.STAY, tier.hotelLabel(),
                rooms.description() + " · " + nights + " night(s) × " + inr(perNight) + "/night" + average, perNight * nights);

        // ---- Food
        long foodPerPerson = Math.round(tier.foodPerDay() * dest.foodMultiplier() / 50.0) * 50;
        bill.add(CostLine.FOOD, "Meals at the destination",
                n + " people × " + nights + " day(s) × " + inr(foodPerPerson) + " per day", foodPerPerson * n * nights);

        // ---- Local travel
        if (budget) {
            LocalBudget lb = dest.localBudget();
            if (lb.isPerPerson()) {
                bill.add(CostLine.LOCAL_TRAVEL, lb.label(),
                        n + " × " + inr(lb.perPerson()) + " per day × " + nights + " day(s)", lb.perPerson() * n * nights);
            } else {
                Combo c = combos.cheapest(n, List.of(new SeatUnit(lb.label(), lb.capacity(), lb.perDay())));
                bill.add(CostLine.LOCAL_TRAVEL, "Getting around", c.description() + " · " + nights + " day(s)", c.cost() * nights);
            }
        } else {
            Combo c = combos.cheapest(n, vehicles.localDay().stream()
                    .map(v -> new SeatUnit(v.label(), v.capacity(), v.perDay() * tier.cabMultiplier()))
                    .toList());
            bill.add(CostLine.LOCAL_TRAVEL, "Cab with driver for sightseeing", c.description() + " · " + nights + " day(s)", c.cost() * nights);
        }

        // ---- Itinerary + sightseeing fees for the places it includes
        ItineraryBuilder.Itinerary itinerary = itineraries.build(dest, new ItineraryBuilder.Journey(
                mode.label(), departure != null ? departure.name() : "your home", publicTransport ? route.arrival() : dest.name(),
                hoursOneWay, travelNights, q.days()), q.edits());
        double feePerPerson = Math.round(itinerary.sightFeePerPerson() * tier.feeMultiplier());
        if (feePerPerson > 0) {
            bill.add(CostLine.SIGHTSEEING, "Entry tickets & activities",
                    n + " × " + inr(feePerPerson) + " for the places in your plan", feePerPerson * n);
        }
        int ownFee = itinerary.extrasFeePerPerson();
        if (ownFee > 0) {
            String names = itinerary.extras().stream().filter(p -> p.feePerPerson() > 0).map(PlanEdits.ExtraPlace::name)
                    .collect(java.util.stream.Collectors.joining(", "));
            bill.add(CostLine.SIGHTSEEING, "Your own places", n + " × " + inr(ownFee) + " · " + names, (double) ownFee * n);
        }

        // ---- Buffer
        bill.add(CostLine.BUFFER, "Tips, water & small extras", "7% safety margin", bill.total() * BUFFER_RATE);

        int total = bill.total();
        return new TravelOption(mode, true, null, total, Math.round((float) total / n), hoursOneWay, mainHours, nights, travelNights > 0,
                List.copyOf(bill.lines), itinerary.days(), List.copyOf(changes), List.copyOf(layovers), null);
    }

    /** Nights spent travelling, each way: one up to {@link #ONE_NIGHT_HOURS}, and one more for every day after that. */
    static int travelNights(double hoursOneWay) {
        if (hoursOneWay < OVERNIGHT_HOURS) {
            return 0;
        }
        return 1 + (int) Math.ceil(Math.max(0, hoursOneWay - ONE_NIGHT_HOURS) / 24);
    }

    private Ride ride(TripQuery q, TravelMode mode, Direction direction, LocalDate day, Route route, int usual) {
        if (mode != TravelMode.FLIGHT) {
            return new Ride(datePricing.bus(day), null);
        }
        String dest = q.destination().key();
        Optional<DatePricing.Factor> direct = datedFares.on(dest, direction, day).flatMap(t -> recent(t, route, "recent fares for this day"));
        if (direct.isEmpty()) {
            return new Ride(datePricing.flight(day, q.dates().today()), null);
        }
        if (q.oneStop()) {
            // Only against a real direct fare for the same day: a saving on a guess isn't a saving.
            Optional<Ticket> stop = datedFares.oneStopOn(dest, direction, day);
            Optional<DatePricing.Factor> cheaper = stop.flatMap(t -> recent(t, route, "recent fares for this day, with 1 stop"))
                    .filter(f -> usual * (direct.get().value() - f.value()) >= MIN_STOP_SAVING);
            if (cheaper.isPresent()) {
                return new Ride(cheaper.get(), stop.get());
            }
        }
        return new Ride(direct.get(), null);
    }

    /** Recent fares are for the cheapest seat; dearer travel styles move by the same share. */
    private static Optional<DatePricing.Factor> recent(Ticket ticket, Route route, String reason) {
        double share = (double) ticket.price() / route.lowestFare();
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

    private Departure delhiHub(String hubKey) {
        Hub hub = catalog.findHub(hubKey).orElseThrow(() -> new IllegalStateException("Catalog has no hub " + hubKey));
        return new Departure(hub.key(), hub.name());
    }

    /**
     * From Delhi: the route's hub, its known rail distance and timetable hours.
     * From another city: its main station, an estimated rail distance and an average speed.
     */
    private TrainLeg trainLeg(TripQuery q, Route route) {
        Station arrival = catalog.findStation(route.station())
                .orElseThrow(() -> new IllegalStateException("Catalog has no station " + route.station()));
        if (q.origin().isDelhi()) {
            Hub hub = catalog.findHub(route.hub()).orElseThrow(() -> new IllegalStateException("Catalog has no hub " + route.hub()));
            boolean known = route.railKm() != null;
            int km = known ? route.railKm() : distances.railKm(hub.location(), arrival.location());
            return new TrainLeg(new Departure(hub.key(), hub.name()), km, !known, route.hours());
        }
        Station home = q.origin().homeStation();
        int km = distances.railKm(home.location(), arrival.location());
        double hours = Math.round(km / AVG_TRAIN_KMPH * 2) / 2.0;
        return new TrainLeg(new Departure(home.code(), home.name()), km, true, hours);
    }

    private Combo cityRide(int people, int km, ComfortTier tier) {
        return combos.cheapest(people, catalog.vehicles().city().stream()
                .map(v -> new SeatUnit(v.label(), v.capacity(), Math.max(v.minFare(), v.perKm() * km) * tier.cabMultiplier()))
                .toList());
    }

    /** Collects the cost lines, rounding each to whole rupees. */
    private static final class Bill {
        private final List<CostLine> lines = new ArrayList<>();

        void add(String group, String label, String detail, double amount) {
            lines.add(new CostLine(group, label, detail, (int) Math.round(amount)));
        }

        int total() {
            return lines.stream().mapToInt(CostLine::amount).sum();
        }
    }
}
