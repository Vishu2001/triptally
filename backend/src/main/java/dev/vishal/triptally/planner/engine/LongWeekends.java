package dev.vishal.triptally.planner.engine;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.SortedMap;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.model.Holidays;
import dev.vishal.triptally.planner.model.LongWeekend;

/**
 * Finds the long weekends in a list of holidays, for people who have Saturday and Sunday off.
 * Every stretch of days off is compared with the next ones: one or a few leaves can join them.
 */
@Component
public class LongWeekends {

    /** Without a leave, three days in a row are a long weekend. One leave has to give at least four. */
    static final int DAYS_WITHOUT_LEAVE = 3;
    static final int DAYS_FOR_ONE_LEAVE = 4;
    /** Two or three leaves have to join two weekends. */
    static final int DAYS_FOR_A_BREAK = 9;
    static final int MOST_LEAVES = 3;

    /**
     * Both in order of date, and neither overlaps itself. A break usually contains long weekends.
     *
     * @param weekends without a leave, or with one
     * @param breaks   nine days or more, for two or three leaves
     */
    public record Year(List<LongWeekend> weekends, List<LongWeekend> breaks) {
    }

    private final Holidays holidays;
    private final Map<String, Year> years;

    public LongWeekends(Holidays holidays) {
        this.holidays = holidays;
        this.years = holidays.lists().entrySet().stream()
                .collect(Collectors.toUnmodifiableMap(Map.Entry::getKey, list -> find(list.getValue().days())));
    }

    /** @param state where they live; null or a state without its own list means India's */
    public Year in(String state) {
        return years.get(holidays.listFor(state));
    }

    boolean isBusyDay(LocalDate day, String state) {
        return in(state).weekends().stream().anyMatch(w -> w.isBusyDay(day));
    }

    boolean isBusyNight(LocalDate night, String state) {
        return in(state).weekends().stream().anyMatch(w -> w.isBusyNight(night));
    }

    private record Stretch(LocalDate from, LocalDate to) {
    }

    static Year find(SortedMap<LocalDate, String> holidays) {
        List<LongWeekend> weekends = new ArrayList<>();
        List<LongWeekend> breaks = new ArrayList<>();
        List<Stretch> off = daysOff(holidays);
        for (int i = 0; i < off.size(); i++) {
            for (int j = i; j < off.size(); j++) {
                LongWeekend w = join(off.subList(i, j + 1), holidays);
                int leaves = w.leaves().size();
                if (leaves > MOST_LEAVES) {
                    break;
                }
                if (w.holidays().isEmpty()) {
                    continue;
                }
                if (leaves == 0 && w.days() >= DAYS_WITHOUT_LEAVE || leaves == 1 && w.days() >= DAYS_FOR_ONE_LEAVE) {
                    weekends.add(w);
                } else if (leaves > 1 && w.days() >= DAYS_FOR_A_BREAK) {
                    breaks.add(w);
                }
            }
        }
        Comparator<LongWeekend> longest = Comparator.comparingInt(LongWeekend::days).reversed();
        Comparator<LongWeekend> fewestLeaves = Comparator.comparingInt(w -> w.leaves().size());
        return new Year(best(weekends, longest.thenComparing(fewestLeaves)), best(breaks, fewestLeaves.thenComparing(longest)));
    }

    /** Where several overlap, only the best one stays: nobody can take both. */
    private static List<LongWeekend> best(List<LongWeekend> found, Comparator<LongWeekend> order) {
        List<LongWeekend> kept = new ArrayList<>();
        found.stream().sorted(order.thenComparing(LongWeekend::from))
                .filter(w -> kept.stream().noneMatch(w::overlaps)).forEach(kept::add);
        return kept.stream().sorted(Comparator.comparing(LongWeekend::from)).toList();
    }

    private static List<Stretch> daysOff(SortedMap<LocalDate, String> holidays) {
        List<Stretch> stretches = new ArrayList<>();
        if (holidays.isEmpty()) {
            return stretches;
        }
        // Two weeks on each side is as far as a break around the first or the last holiday can reach.
        LocalDate end = holidays.lastKey().plusWeeks(2);
        for (LocalDate day = holidays.firstKey().minusWeeks(2); day.isBefore(end); day = day.plusDays(1)) {
            if (!isOff(day, holidays)) {
                continue;
            }
            LocalDate from = day;
            while (isOff(day.plusDays(1), holidays)) {
                day = day.plusDays(1);
            }
            stretches.add(new Stretch(from, day));
        }
        return stretches;
    }

    private static LongWeekend join(List<Stretch> off, SortedMap<LocalDate, String> holidays) {
        LocalDate from = off.getFirst().from();
        LocalDate after = off.getLast().to().plusDays(1);
        return new LongWeekend(from, off.getLast().to(),
                from.datesUntil(after).filter(day -> !isOff(day, holidays)).toList(), holidays.subMap(from, after));
    }

    private static boolean isOff(LocalDate day, SortedMap<LocalDate, String> holidays) {
        return day.getDayOfWeek() == DayOfWeek.SATURDAY || day.getDayOfWeek() == DayOfWeek.SUNDAY || holidays.containsKey(day);
    }
}
