package dev.vishal.triptally.planner.dto;

import java.time.LocalDate;
import java.time.ZoneId;

/** Which start dates can be planned. "Today" is India's, wherever the server runs. */
public final class TripDay {

    private static final ZoneId INDIA = ZoneId.of("Asia/Kolkata");

    private TripDay() {
    }

    public static LocalDate today() {
        return LocalDate.now(INDIA);
    }

    /** True for no date at all: picking one is optional. */
    static boolean inRange(LocalDate start) {
        LocalDate today = today();
        return start == null || (!start.isBefore(today) && !start.isAfter(today.plusYears(1)));
    }
}
