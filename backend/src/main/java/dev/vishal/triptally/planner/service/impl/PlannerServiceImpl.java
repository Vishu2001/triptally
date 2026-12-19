package dev.vishal.triptally.planner.service.impl;

import static dev.vishal.triptally.planner.engine.Money.inr;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.springframework.stereotype.Service;

import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.common.exception.UnknownOptionException;
import dev.vishal.triptally.fares.service.DatedFares;
import dev.vishal.triptally.fares.service.UsualFlights;
import dev.vishal.triptally.planner.dto.PlanRequest;
import dev.vishal.triptally.planner.dto.PlanResponse;
import dev.vishal.triptally.planner.dto.SuggestionRequest;
import dev.vishal.triptally.planner.dto.SuggestionResponse;
import dev.vishal.triptally.planner.dto.TripDay;
import dev.vishal.triptally.planner.engine.LegFinder;
import dev.vishal.triptally.planner.engine.OriginResolver;
import dev.vishal.triptally.planner.engine.TravelOptionCalculator;
import dev.vishal.triptally.planner.mapper.PlanMapper;
import dev.vishal.triptally.planner.model.OneStopOffer;
import dev.vishal.triptally.planner.model.Party;
import dev.vishal.triptally.planner.model.PlanEdits;
import dev.vishal.triptally.planner.model.Suggestion;
import dev.vishal.triptally.planner.model.TravelOption;
import dev.vishal.triptally.planner.model.TripDates;
import dev.vishal.triptally.planner.model.TripPlan;
import dev.vishal.triptally.planner.model.TripQuery;
import dev.vishal.triptally.planner.service.PlannerService;

/**
 * Business rules for planning:
 *   1. resolve the start (zone or GPS) and look up destination / tier (unknown → 400)
 *   2. price every travel mode, find the cheapest (a rushed one only if nothing else fits the days) and the fastest
 *   3. show the mode the traveller asked for, or the cheapest if theirs doesn't work
 *   4. longer trips: offer flights with a stop when they save money
 *   5. group-size tip: would one more person lower everyone's share?
 */
@Service
public class PlannerServiceImpl implements PlannerService {

    /** Only show the group-size tip when it saves each person at least this much. */
    static final int MIN_TIP_SAVING = 150;
    static final int MAX_PEOPLE = 20;
    /** On a trip this long, a few hours at an airport cost no sightseeing. */
    static final int LONG_TRIP_DAYS = 7;
    /** Flights with a stop must save each person at least this much to be offered. */
    static final int MIN_ONE_STOP_SAVING = 500;
    /** Door to door, stop included: longer than this stops being one day of travel. */
    static final double MAX_ONE_STOP_HOURS = 12;
    static final int MAX_SUGGESTIONS = 4;

    /** A rushed way saves its hotel nights, which isn't a better price for the same trip. */
    private static final Comparator<TravelOption> BEST_VALUE =
            Comparator.comparing(TravelOption::rushed).thenComparingInt(TravelOption::total);

    private final CatalogRepository catalog;
    private final OriginResolver origins;
    private final TravelOptionCalculator calculator;
    private final PlanMapper mapper;
    private final DatedFares datedFares;
    private final UsualFlights usualFlights;
    private final LegFinder legs;

    public PlannerServiceImpl(CatalogRepository catalog, OriginResolver origins, TravelOptionCalculator calculator, PlanMapper mapper,
                              DatedFares datedFares, UsualFlights usualFlights, LegFinder legs) {
        this.catalog = catalog;
        this.origins = origins;
        this.calculator = calculator;
        this.mapper = mapper;
        this.datedFares = datedFares;
        this.usualFlights = usualFlights;
        this.legs = legs;
    }

    @Override
    public PlanResponse plan(PlanRequest request) {
        TripQuery asked = new TripQuery(
                origins.resolve(request.zone(), request.city(), request.lat(), request.lng(), request.town(), request.near()),
                catalog.findDestination(request.destination()).orElseThrow(() -> new UnknownOptionException("destination", request.destination())),
                catalog.findTier(request.tier()).orElseThrow(() -> new UnknownOptionException("tier", request.tier())),
                Party.of(request.people(), request.children(), request.toddlers(), request.infants()),
                request.days(),
                dates(request.startDate()),
                edits(request),
                false);
        TravelMode requested = request.mode() == null ? null : TravelMode.fromKey(request.mode()).orElse(null);

        boolean stopsFit = stopsFit(asked);
        fetchFlightFares(asked, stopsFit);
        List<TravelOption> direct = priceAllModes(asked);
        Optional<TravelOption> withStop = stopsFit ? cheaperWithStop(asked, direct, Boolean.TRUE.equals(request.oneStop())) : Optional.empty();
        List<TravelOption> options = direct.stream()
                .map(o -> o.mode() == TravelMode.FLIGHT ? withStop.orElse(o) : o).toList();
        // From here on, the query describes the plan that's shown.
        TripQuery query = asked.withOneStop(withStop.isPresent() && withStop.get().oneStop().chosen());
        Optional<TravelOption> cheapest = options.stream().filter(TravelOption::available).min(BEST_VALUE);
        Optional<TravelOption> fastest = options.stream().filter(TravelOption::available).min(Comparator.comparingDouble(TravelOption::hoursOneWay));
        Optional<TravelOption> preferred = options.stream().filter(o -> o.mode() == requested && o.available()).findFirst();
        TravelOption selected = preferred.or(() -> cheapest).orElse(null);

        String note = null;
        if (selected == null) {
            note = whyNothingFits(query, options);
        } else if (requested != null && preferred.isEmpty()) {
            TravelOption wanted = options.stream().filter(o -> o.mode() == requested).findFirst().orElseThrow();
            note = "%s doesn't work for this trip (%s). Showing the cheapest option instead.".formatted(requested.label(), wanted.reason());
        }

        return mapper.toResponse(new TripPlan(query, options, requested,
                mode(selected), cheapest.map(TravelOption::mode).orElse(null), fastest.map(TravelOption::mode).orElse(null),
                note, groupSizeTip(query, selected)));
    }

    /** The one step that asks the internet, before any pricing: the engine then reads what was found. */
    private void fetchFlightFares(TripQuery query, boolean stopsFit) {
        legs.airports(query.origin(), query.destination()).ifPresent(airports -> {
            boolean delhi = query.origin().isDelhi();
            if (!delhi) { // Delhi's usual fares are in the catalog, checked every night
                usualFlights.refresh(airports.from(), airports.to());
            }
            if (query.dates() != null) {
                LocalDate start = query.dates().start();
                datedFares.refresh(airports.from(), airports.to(), start, start.plusDays(query.days() - 1), stopsFit || !delhi);
            }
        });
    }

    /** Only a trip that's too short has hours: the other reasons (no route, already there) aren't about the days. */
    private static String whyNothingFits(TripQuery query, List<TravelOption> options) {
        return options.stream().filter(o -> o.hoursOneWay() > 0).min(Comparator.comparingDouble(TravelOption::hoursOneWay))
                .map(o -> "It's about %d hours each way by %s, so %d days is too short."
                        .formatted(Math.round(o.hoursOneWay()), o.mode() == TravelMode.CAB ? "road" : o.mode().label().toLowerCase(), query.days()))
                .orElseGet(() -> options.stream().map(TravelOption::reason).distinct().count() == 1
                        ? options.getFirst().reason() + ". Pick another place to go." : "We can't price this trip yet.");
    }

    /** No date picked: null, and the plan uses the usual prices. */
    private static TripDates dates(LocalDate start) {
        return start == null ? null : new TripDates(start, TripDay.today());
    }

    private static PlanEdits edits(PlanRequest request) {
        Set<String> skip = request.skip() == null ? Set.of() : Set.copyOf(request.skip());
        List<PlanEdits.ExtraPlace> extras = request.extras() == null ? List.of() : request.extras().stream()
                .map(p -> new PlanEdits.ExtraPlace(p.name().strip(),
                        p.feePerPerson() == null ? 0 : p.feePerPerson(), p.slot() == null ? 0 : p.slot()))
                .toList();
        return new PlanEdits(skip, extras);
    }

    @Override
    public List<SuggestionResponse> suggest(SuggestionRequest request) {
        TripQuery base = new TripQuery(
                origins.resolve(request.zone(), request.city(), request.lat(), request.lng(), request.town(), request.near()),
                null,
                catalog.findTier(request.tier()).orElseThrow(() -> new UnknownOptionException("tier", request.tier())),
                Party.of(request.people(), request.children(), request.toddlers(), request.infants()),
                request.days(),
                dates(request.startDate()));
        String vibe = request.vibe() == null || request.vibe().isBlank() ? null : request.vibe();
        Integer budget = request.budgetPerPerson() == null || request.budgetPerPerson() == 0 ? null : request.budgetPerPerson();

        return catalog.findDestinations().stream()
                .map(dest -> score(base.withDestination(dest), vibe, budget))
                .flatMap(Optional::stream)
                .sorted(Comparator.comparingInt(Suggestion::score).reversed()
                        .thenComparingInt(s -> s.cheapest().perPerson()))
                .limit(MAX_SUGGESTIONS)
                .map(mapper::toResponse)
                .toList();
    }

    /** Days to spare, and an economy seat: business travellers pay to avoid exactly this. */
    private static boolean stopsFit(TripQuery query) {
        String seat = query.tier().travelClass(TravelMode.FLIGHT);
        return query.dates() != null && seat != null && seat.startsWith("Economy")
                && (query.days() >= LONG_TRIP_DAYS || query.days() > query.destination().recommendedDays());
    }

    /**
     * The flight option with its one-stop offer attached: the direct one, or the one with a stop if the
     * traveller chose that. The saving compares two complete trips, so the extra meals are counted.
     */
    private Optional<TravelOption> cheaperWithStop(TripQuery query, List<TravelOption> direct, boolean chosen) {
        TravelOption before = direct.stream().filter(o -> o.mode() == TravelMode.FLIGHT).findFirst().orElseThrow();
        TravelOption after = calculator.calculate(query.withOneStop(true), TravelMode.FLIGHT);
        int saving = before.perPerson() - after.perPerson();
        if (!before.available() || !after.available() || after.layovers().isEmpty()
                || saving < MIN_ONE_STOP_SAVING || after.hoursOneWay() > MAX_ONE_STOP_HOURS) {
            return Optional.empty();
        }
        return Optional.of((chosen ? after : before).withOneStop(new OneStopOffer(saving, chosen, after.layovers())));
    }

    private List<TravelOption> priceAllModes(TripQuery query) {
        return Arrays.stream(TravelMode.values()).map(m -> calculator.calculate(query, m)).toList();
    }

    /** Empty when no travel mode fits the days. */
    private Optional<Suggestion> score(TripQuery query, String vibe, Integer budget) {
        Destination dest = query.destination();
        Optional<TravelOption> best = priceAllModes(query).stream()
                .filter(TravelOption::available)
                .min(BEST_VALUE);
        if (best.isEmpty()) {
            return Optional.empty();
        }
        int score = 0;
        List<String> reasons = new ArrayList<>();
        if (vibe != null && dest.vibes().contains(vibe)) {
            score += 3;
            reasons.add("great for " + vibe);
        }
        if (query.days() >= dest.idealDays() && !best.get().rushed()) {
            score += 2;
            reasons.add(query.days() + " days is enough");
        } else if (query.days() >= dest.minDays()) {
            score += 1;
            reasons.add("a bit rushed but doable");
        } else {
            score -= 5;
            reasons.add("rushed: better with " + dest.minDays() + " days");
        }
        if (budget != null) {
            if (best.get().perPerson() <= budget) {
                score += 2;
                reasons.add("fits your budget");
            } else {
                score -= 3;
            }
        }
        return Optional.of(new Suggestion(dest, score, List.copyOf(reasons), best.get()));
    }

    /** Cabs and rooms are shared, so one more person can make it cheaper for everyone. */
    private String groupSizeTip(TripQuery query, TravelOption selected) {
        if (selected == null || query.people() >= MAX_PEOPLE) {
            return null;
        }
        TravelOption withOneMore = calculator.calculate(query.withOneMoreAdult(), selected.mode());
        int saving = selected.perPerson() - withOneMore.perPerson();
        if (!withOneMore.available() || saving < MIN_TIP_SAVING) {
            return null;
        }
        if (query.party().hasChildren()) {
            return "Cabs and rooms are shared, so with one more adult each adult would pay %s instead of %s (save %s each)."
                    .formatted(inr(withOneMore.perPerson()), inr(selected.perPerson()), inr(saving));
        }
        return "Cabs and rooms are shared, so with %d people each person would pay %s instead of %s (save %s each)."
                .formatted(query.people() + 1, inr(withOneMore.perPerson()), inr(selected.perPerson()), inr(saving));
    }

    private static TravelMode mode(TravelOption option) {
        return option == null ? null : option.mode();
    }
}
