package dev.vishal.triptally.planner.engine;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.util.List;
import java.util.SortedMap;
import java.util.TreeMap;

import org.junit.jupiter.api.Test;

import dev.vishal.triptally.planner.model.LongWeekend;

class LongWeekendsTest {

    private final LongWeekends real = RealLongWeekends.read();

    /** "01-23 to 01-26, leave 01-25", without the year. */
    private static List<String> summaries(List<LongWeekend> weekends) {
        return weekends.stream().map(w -> day(w.from()) + " to " + day(w.to())
                + (w.leaves().isEmpty() ? "" : ", leave " + String.join(" ", w.leaves().stream().map(LongWeekendsTest::day).toList()))).toList();
    }

    private static String day(LocalDate date) {
        return date.toString().substring(5);
    }

    /** Holidays in February 2027, which starts on a Monday. */
    private static LongWeekends.Year february(int... days) {
        SortedMap<LocalDate, String> holidays = new TreeMap<>();
        for (int day : days) {
            holidays.put(LocalDate.of(2027, 2, day), "Holiday " + day);
        }
        return LongWeekends.find(holidays);
    }

    /** Worked out by hand with a calendar. */
    @Test
    void indiasListIn2027() {
        assertThat(summaries(real.in("India").weekends())).containsExactly(
                "01-23 to 01-26, leave 01-25", "03-20 to 03-23, leave 03-22", "03-26 to 03-28", "04-15 to 04-19, leave 04-16",
                "05-15 to 05-17", "05-20 to 05-23, leave 05-21", "10-29 to 10-31");
        assertThat(summaries(real.in("India").breaks())).containsExactly(
                "03-20 to 03-28, leave 03-22 03-24 03-25", "05-15 to 05-23, leave 05-18 05-19 05-21");
    }

    @Test
    void aStateHasItsOwn() {
        assertThat(summaries(real.in("Kerala").weekends())).contains("09-11 to 09-15");
        assertThat(summaries(real.in("Assam").weekends())).contains("04-14 to 04-18");
        assertThat(summaries(real.in("West Bengal").weekends())).contains("10-06 to 10-10");
        assertThat(real.in("Goa")).isSameAs(real.in(null)).isSameAs(real.in("India"));
    }

    @Test
    void aFridayOrMondayOffIsEnough() {
        assertThat(summaries(february(5).weekends())).containsExactly("02-05 to 02-07");
        assertThat(summaries(february(8).weekends())).containsExactly("02-06 to 02-08");
    }

    @Test
    void aThursdayOrTuesdayNeedsOneLeaveAndAWednesdayTwo() {
        assertThat(summaries(february(11).weekends())).containsExactly("02-11 to 02-14, leave 02-12");
        assertThat(summaries(february(9).weekends())).containsExactly("02-06 to 02-09, leave 02-08");
        assertThat(february(10).weekends()).isEmpty();
        assertThat(february(10).breaks()).isEmpty();
    }

    @Test
    void aHolidayOnAWeekendGivesNothing() {
        assertThat(february(13, 14)).isEqualTo(new LongWeekends.Year(List.of(), List.of()));
    }

    @Test
    void twoHolidaysInAWeekJoinItsWeekends() {
        LongWeekends.Year year = february(9, 11);
        assertThat(summaries(year.breaks())).containsExactly("02-06 to 02-14, leave 02-08 02-10 02-12");
        assertThat(summaries(year.weekends())).containsExactly("02-06 to 02-09, leave 02-08", "02-11 to 02-14, leave 02-12");
    }

    @Test
    void ofTwoThatOverlapTheLongerOneStays() {
        // Friday off gives three days; with Thursday's leave, Wednesday to Sunday gives five.
        assertThat(summaries(february(10, 12).weekends())).containsExactly("02-10 to 02-14, leave 02-11");
    }

    @Test
    void namesItsHolidays() {
        assertThat(february(5).weekends().getFirst().name()).isEqualTo("Holiday 5");
        assertThat(february(10, 12).weekends().getFirst().name()).isEqualTo("Holiday 10 and Holiday 12");
        assertThat(february(10, 11, 12).weekends().getFirst().name()).isEqualTo("Holiday 10 to Holiday 12");
    }
}
