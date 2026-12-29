package dev.vishal.triptally.planner.engine;

import java.time.LocalDate;
import java.time.Month;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.EnumSet;
import java.util.List;
import java.util.Optional;
import java.util.OptionalDouble;
import java.util.Set;
import java.util.function.BinaryOperator;
import java.util.function.Predicate;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.model.ComfortTier;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.planner.model.LongWeekend;
import dev.vishal.triptally.planner.model.Origin;
import dev.vishal.triptally.planner.model.Party;
import dev.vishal.triptally.planner.model.TripDates;
import dev.vishal.triptally.planner.model.TripIdea;
import dev.vishal.triptally.planner.model.TripQuery;

/**
 * Picks a few places for each long weekend: close enough for its days, in season, not the same ones every
 * time, and one of them a bigger trip by air when there are days for it. Fewer when there's little worth going to.
 *
 * A night train or bus leaves the evening before the first day off, after work. By day they leave on that day.
 */
@Component
public class WeekendTrips {

    static final int IDEAS = 4;
    /** A place that needs this many days is worth a flight. */
    static final int BIG_TRIP_DAYS = 4;
    /** Nobody spends two whole days of a long weekend at airports. */
    static final double LONGEST_BY_DAY = 10;
    /** No trip costs more than this many times the cheapest one, and the big one by air no more than this many. */
    static final double DEAREST = 2;
    static final double DEAREST_BY_AIR = 3.5;

    // While choosing, these make a trip count as cheaper or dearer than it is.
    static final double FRIENDS_LIKE_IT = 0.85;
    static final double SAME_KIND = 1.3;
    static final double SHOWN_LAST_TIME = 1.4;
    static final double SHOWN_BEFORE_THAT = 1.2;

    private static final String HILLS = "mountains";
    private static final String SEA = "beach";
    private static final Set<Month> RAINS = EnumSet.of(Month.JULY, Month.AUGUST, Month.SEPTEMBER);

    private static final Comparator<TripIdea> SEASON_THEN_PRICE = Comparator.comparing(TripIdea::offSeason).thenComparingInt(TripIdea::perPerson);

    private final CatalogRepository catalog;
    private final TravelOptionCalculator calculator;

    public WeekendTrips(CatalogRepository catalog, TravelOptionCalculator calculator) {
        this.catalog = catalog;
        this.calculator = calculator;
    }

    /** @return for each weekend, in the same order, up to {@link #IDEAS} trips: those in season first, then by price */
    public List<List<TripIdea>> pick(Origin origin, ComfortTier tier, Party party, LocalDate today, List<LongWeekend> weekends) {
        List<Way> ways = catalog.findDestinations().stream().flatMap(place -> ways(origin, place).stream()).toList();
        List<List<TripIdea>> all = new ArrayList<>();
        for (LongWeekend weekend : weekends) {
            Collection<TripIdea> possible = ways.stream()
                    .map(way -> price(way, origin, tier, party, today, weekend)).flatMap(Optional::stream)
                    .collect(Collectors.toMap(TripIdea::destination, idea -> idea, BinaryOperator.minBy(Comparator.comparingInt(TripIdea::perPerson))))
                    .values();
            all.add(new Choice(possible, shown(all, 1), shown(all, 2)).make(weekend.days()));
        }
        return all;
    }

    /**
     * The trips of one weekend again, once the fares of its flights were looked up: before that they're priced
     * at the usual ones, as looking up every place would take too long. A flight that's too dear now is left out.
     */
    public List<TripIdea> withNewFares(List<TripIdea> ideas) {
        int cheapest = ideas.stream().mapToInt(TripIdea::perPerson).min().orElse(0);
        return ideas.stream()
                .flatMap(idea -> idea.byAir() ? price(idea.trip(), TravelMode.FLIGHT, idea.offSeason()).stream() : Stream.of(idea))
                .filter(idea -> !idea.byAir() || idea.perPerson() <= DEAREST_BY_AIR * cheapest)
                .sorted(SEASON_THEN_PRICE).toList();
    }

    /** One way of getting to one place, before anything is priced. */
    private record Way(Destination place, TravelMode mode, double hours) {

        boolean byNight() {
            return TravelOptionCalculator.travelNights(mode, hours) > 0;
        }

        /**
         * By day up to 8 hours each way for 3 days off, and 10 for more. A night in a train or bus costs less
         * of the trip: up to 16 hours, and 4 more for every other day. Nobody should drive through the night.
         */
        boolean fits(int daysOff) {
            return byNight() ? (mode == TravelMode.TRAIN || mode == TravelMode.BUS) && hours <= 4 + 4 * daysOff
                    : hours <= Math.min(2 + 2 * daysOff, LONGEST_BY_DAY);
        }
    }

    private List<Way> ways(Origin origin, Destination place) {
        List<Way> ways = new ArrayList<>();
        for (TravelMode mode : TravelMode.values()) {
            OptionalDouble hours = calculator.hoursOneWay(origin, place, mode);
            hours.ifPresent(h -> ways.add(new Way(place, mode, h)));
        }
        return ways;
    }

    private Optional<TripIdea> price(Way way, Origin origin, ComfortTier tier, Party party, LocalDate today, LongWeekend weekend) {
        Destination place = way.place();
        int daysOff = Math.min(weekend.days(), place.recommendedDays());
        int days = way.byNight() ? daysOff + 1 : daysOff;
        LocalDate start = way.byNight() ? weekend.from().minusDays(1) : weekend.from();
        if (!way.fits(daysOff) || days < TravelOptionCalculator.minDays(place, way.mode(), way.hours()) || start.isBefore(today)
                || !place.canBeSuggested(start, start.plusDays(days - 1))) {
            return Optional.empty();
        }
        Month month = weekend.from().getMonth();
        boolean offSeason = !DatePricing.months(place.bestMonths()).contains(month);
        if (offSeason && !isPleasant(place, month)) {
            return Optional.empty();
        }
        return price(new TripQuery(origin, place, tier, party, days, new TripDates(start, today)), way.mode(), offSeason);
    }

    private Optional<TripIdea> price(TripQuery trip, TravelMode mode, boolean offSeason) {
        return Optional.of(calculator.calculate(trip, mode)).filter(way -> way.available() && !way.rushed())
                .map(way -> new TripIdea(trip, way, offSeason));
    }

    /** Out of season the plains are too hot before the rains, and the roads in the hills slide during them. The sea is fine. */
    private static boolean isPleasant(Destination place, Month month) {
        return place.vibes().contains(SEA) || RAINS.contains(month) && !place.vibes().contains(HILLS);
    }

    /** The places shown so many weekends earlier. */
    private static Set<Destination> shown(List<List<TripIdea>> all, int weekendsAgo) {
        return all.size() < weekendsAgo ? Set.of()
                : all.get(all.size() - weekendsAgo).stream().map(TripIdea::destination).collect(Collectors.toSet());
    }

    /** Choosing from what's possible on one weekend. */
    private static final class Choice {
        private final Collection<TripIdea> possible;
        private final Set<Destination> lastTime;
        private final Set<Destination> beforeThat;
        private final List<TripIdea> picked = new ArrayList<>();

        Choice(Collection<TripIdea> possible, Set<Destination> lastTime, Set<Destination> beforeThat) {
            this.possible = possible;
            this.lastTime = lastTime;
            this.beforeThat = beforeThat;
        }

        List<TripIdea> make(int daysOff) {
            int cheapest = possible.stream().mapToInt(TripIdea::perPerson).min().orElse(0);
            Predicate<TripIdea> byAir = TripIdea::byAir;
            Predicate<TripIdea> byLand = byAir.negate().and(idea -> idea.perPerson() <= DEAREST * cheapest);
            Predicate<TripIdea> offSeason = TripIdea::offSeason;
            if (daysOff >= BIG_TRIP_DAYS) {
                add(1, byAir.and(idea -> !idea.offSeason() && idea.destination().idealDays() >= BIG_TRIP_DAYS
                        && idea.perPerson() <= DEAREST_BY_AIR * cheapest));
            }
            add(IDEAS, byLand.and(offSeason.negate()));
            add(IDEAS, byLand.and(offSeason));
            return picked.stream().sorted(SEASON_THEN_PRICE).toList();
        }

        private void add(int most, Predicate<TripIdea> wanted) {
            for (int i = 0; i < most && picked.size() < IDEAS; i++) {
                possible.stream().filter(wanted).filter(idea -> !picked.contains(idea))
                        .min(Comparator.comparingDouble(this::weigh)).ifPresent(picked::add);
            }
        }

        private double weigh(TripIdea idea) {
            Destination place = idea.destination();
            return idea.perPerson()
                    * (place.vibes().contains("friends") ? FRIENDS_LIKE_IT : 1)
                    * (place.lesserKnown() ? Suggestions.LESSER_KNOWN_COUNTS_AS : 1)
                    * Math.pow(SAME_KIND, picked.stream().filter(p -> kind(p).equals(kind(idea))).count())
                    * (lastTime.contains(place) ? SHOWN_LAST_TIME : beforeThat.contains(place) ? SHOWN_BEFORE_THAT : 1);
        }

        /** What the place is best known for. */
        private static String kind(TripIdea idea) {
            return idea.destination().vibes().getFirst();
        }
    }
}
