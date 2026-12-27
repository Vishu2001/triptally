package dev.vishal.triptally.planner.model;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.SortedMap;

/**
 * Days off in a row, around at least one holiday.
 *
 * @param leaves   the working days among them, to take off
 * @param holidays the holidays among them, by date
 */
public record LongWeekend(LocalDate from, LocalDate to, List<LocalDate> leaves, SortedMap<LocalDate, String> holidays) {

    public int days() {
        return (int) ChronoUnit.DAYS.between(from, to) + 1;
    }

    /** "Holi", "Holi and Good Friday", or with more of them "Ambedkar Jayanti to Mahavir Jayanti". */
    public String name() {
        List<String> names = holidays.values().stream().distinct().toList();
        return names.size() == 1 ? names.getFirst()
                : names.getFirst() + (names.size() == 2 ? " and " : " to ") + names.getLast();
    }

    /** Buses and flights are full from the evening before until the last day. */
    public boolean isBusyDay(LocalDate day) {
        return !day.isBefore(from.minusDays(1)) && !day.isAfter(to);
    }

    /** Hotels too, but by the last night most people are home. */
    public boolean isBusyNight(LocalDate night) {
        return isBusyDay(night) && night.isBefore(to);
    }

    public boolean overlaps(LongWeekend other) {
        return !from.isAfter(other.to) && !other.from.isAfter(to);
    }
}
