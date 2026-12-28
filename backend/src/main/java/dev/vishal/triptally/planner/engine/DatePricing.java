package dev.vishal.triptally.planner.engine;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.Month;
import java.time.MonthDay;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.stereotype.Component;

/**
 * Moves a usual price up or down for a travel date. The usual price is the one in the catalog.
 *
 * These are rules of thumb, not live fares: flights cost more at short notice, on Fridays and
 * Sundays, on long weekends and in holiday weeks; hotels on weekends, long or not, in holiday weeks
 * and in season. Trains and cabs aren't here because their rates don't depend on the date in our fare tables.
 *
 * Long weekends differ from state to state, so each price also depends on where the travellers live.
 */
@Component
public class DatePricing {

    static final double HOLIDAY_FLIGHT = 1.35;
    static final double HOLIDAY_BUS = 1.30;
    static final double HOLIDAY_HOTEL = 1.35;
    /**
     * Flights, buses and hotels alike. Reports from 2024 to 2026: hotels 10 to 27% dearer, private buses
     * 25 to 100%, flights from no change to double. This stays near the lower end.
     */
    static final double LONG_WEEKEND = 1.20;
    static final double WEEKEND_TRAVEL = 1.10;
    static final double MIDWEEK_FLIGHT = 0.95;
    static final double WEEKEND_HOTEL = 1.10;
    static final double OFF_SEASON_HOTEL = 0.80;

    /** The price as a share of the usual one (1.35 = 35% more) and why. */
    public record Factor(double value, List<String> reasons) {

        public int percent() {
            return (int) Math.round((value - 1) * 100);
        }

        public String reason() {
            return String.join(", ", reasons);
        }
    }

    private record Holiday(String name, LocalDate from, LocalDate to) {
    }

    /** Festivals that move every year: add the next year's when its dates are out. */
    private static final List<Holiday> FESTIVALS = List.of(
            new Holiday("Holi", LocalDate.of(2027, 3, 19), LocalDate.of(2027, 3, 24)),
            new Holiday("Dussehra", LocalDate.of(2027, 10, 8), LocalDate.of(2027, 10, 11)),
            new Holiday("Diwali", LocalDate.of(2027, 10, 26), LocalDate.of(2027, 11, 1)));
    private static final MonthDay YEAR_END_FROM = MonthDay.of(12, 20);
    private static final MonthDay YEAR_END_TO = MonthDay.of(1, 3);

    /** "Mar–Jun" inside a destination's best months, e.g. "Mar–Jun, Oct–Feb (snow)". */
    private static final Pattern MONTH_RANGE = Pattern.compile("([A-Z][a-z]{2})\\s*[–-]\\s*([A-Z][a-z]{2})");

    private final LongWeekends longWeekends;

    public DatePricing(LongWeekends longWeekends) {
        this.longWeekends = longWeekends;
    }

    /** The same, on a route where people from every state fly. */
    public Factor flight(LocalDate day, LocalDate today) {
        return flight(day, today, null);
    }

    /**
     * One flight on one day, booked today.
     *
     * @param state where the travellers live, or null
     */
    public Factor flight(LocalDate day, LocalDate today, String state) {
        Builder f = new Builder();
        boolean rush = holiday(day).isPresent() || longWeekends.isBusyDay(day, state);
        long notice = ChronoUnit.DAYS.between(today, day);
        if (notice <= 7) {
            f.times(1.40, "less than 8 days' notice");
        } else if (notice <= 14) {
            f.times(1.25, "2 weeks' notice or less");
        } else if (notice < 28) {
            f.times(1.10, "less than 4 weeks' notice");
        }
        if (isWeekendTravel(day)) {
            f.times(WEEKEND_TRAVEL, "weekend rush");
        } else if (!rush && (day.getDayOfWeek() == DayOfWeek.TUESDAY || day.getDayOfWeek() == DayOfWeek.WEDNESDAY)) {
            f.times(MIDWEEK_FLIGHT, "midweek");
        }
        f.rush(holiday(day), HOLIDAY_FLIGHT, rush);
        return f.build();
    }

    /** One bus ride on one day. */
    public Factor bus(LocalDate day, String state) {
        Builder f = new Builder();
        if (isWeekendTravel(day)) {
            f.times(WEEKEND_TRAVEL, "weekend rush");
        }
        f.rush(holiday(day), HOLIDAY_BUS, longWeekends.isBusyDay(day, state));
        return f.build();
    }

    /** The whole hotel stay: the average over its nights, since each night has its own price. */
    public Factor hotel(LocalDate checkIn, int nights, String bestMonths, String state) {
        Set<Month> season = months(bestMonths);
        Set<String> reasons = new LinkedHashSet<>();
        double sum = 0;
        for (int i = 0; i < nights; i++) {
            LocalDate night = checkIn.plusDays(i);
            Builder f = new Builder();
            if (!season.isEmpty() && !season.contains(night.getMonth())) {
                f.times(OFF_SEASON_HOTEL, "off season");
            }
            if (night.getDayOfWeek() == DayOfWeek.FRIDAY || night.getDayOfWeek() == DayOfWeek.SATURDAY) {
                f.times(WEEKEND_HOTEL, "weekend nights");
            }
            f.rush(holiday(night), HOLIDAY_HOTEL, longWeekends.isBusyNight(night, state));
            sum += f.value;
            reasons.addAll(f.reasons);
        }
        return new Factor(sum / nights, List.copyOf(reasons));
    }

    /** Everyone leaves on Friday and comes back on Sunday. */
    private static boolean isWeekendTravel(LocalDate day) {
        return day.getDayOfWeek() == DayOfWeek.FRIDAY || day.getDayOfWeek() == DayOfWeek.SUNDAY;
    }

    private static Optional<String> holiday(LocalDate day) {
        MonthDay md = MonthDay.from(day);
        if (!md.isBefore(YEAR_END_FROM) || !md.isAfter(YEAR_END_TO)) {
            return Optional.of("Christmas & New Year");
        }
        return FESTIVALS.stream().filter(h -> !day.isBefore(h.from()) && !day.isAfter(h.to())).map(Holiday::name).findFirst();
    }

    /** The months in "Mar–Jun, Oct–Feb (snow)". Empty if the text has none, which means "no off season". */
    public static Set<Month> months(String bestMonths) {
        Set<Month> months = new LinkedHashSet<>();
        Matcher m = MONTH_RANGE.matcher(bestMonths == null ? "" : bestMonths);
        while (m.find()) {
            Optional<Month> from = month(m.group(1));
            Optional<Month> to = month(m.group(2));
            if (from.isPresent() && to.isPresent()) {
                for (Month x = from.get(); ; x = x.plus(1)) {
                    months.add(x);
                    if (x == to.get()) {
                        break;
                    }
                }
            }
        }
        return months;
    }

    private static Optional<Month> month(String shortName) {
        return Arrays.stream(Month.values()).filter(x -> x.name().startsWith(shortName.toUpperCase())).findFirst();
    }

    private static final class Builder {
        private double value = 1;
        private final List<String> reasons = new ArrayList<>();

        void times(double factor, String reason) {
            value *= factor;
            reasons.add(reason);
        }

        /** A festival week is dearer than a long weekend, so where both apply the festival counts. */
        void rush(Optional<String> festival, double festivalFactor, boolean longWeekend) {
            if (festival.isPresent()) {
                times(festivalFactor, festival.get());
            } else if (longWeekend) {
                times(LONG_WEEKEND, "long weekend");
            }
        }

        Factor build() {
            return new Factor(value, List.copyOf(reasons));
        }
    }
}
