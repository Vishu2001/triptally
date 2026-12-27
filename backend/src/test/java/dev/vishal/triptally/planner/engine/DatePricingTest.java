package dev.vishal.triptally.planner.engine;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import java.time.LocalDate;
import java.time.Month;

import org.junit.jupiter.api.Test;

class DatePricingTest {

    /** A Tuesday. */
    private static final LocalDate TODAY = LocalDate.of(2026, 12, 15);

    private final DatePricing pricing = new DatePricing(RealLongWeekends.read());

    @Test
    void anOrdinaryDayBookedEarlyCostsTheUsualFare() {
        // Monday 15 Feb 2027, two months ahead
        DatePricing.Factor f = pricing.flight(LocalDate.of(2027, 2, 15), TODAY);
        assertThat(f.percent()).isZero();
        assertThat(f.reasons()).isEmpty();
    }

    @Test
    void flightsCostMoreTheLaterYouBook() {
        // All Mondays, outside every holiday
        LocalDate day = LocalDate.of(2027, 2, 15);
        assertThat(pricing.flight(day, day.minusDays(5)).percent()).isEqualTo(40);
        assertThat(pricing.flight(day, day.minusDays(8)).percent()).isEqualTo(25);
        assertThat(pricing.flight(day, day.minusDays(20)).percent()).isEqualTo(10);
        assertThat(pricing.flight(day, day.minusDays(28)).percent()).isZero();
    }

    @Test
    void holidayWeeksCrossTheYearEnd() {
        assertThat(pricing.bus(LocalDate.of(2026, 12, 19), null).reasons()).isEmpty();
        assertThat(pricing.bus(LocalDate.of(2026, 12, 31), null).reasons()).containsExactly("Christmas & New Year");
        assertThat(pricing.bus(LocalDate.of(2027, 1, 2), null).reasons()).containsExactly("Christmas & New Year");
        assertThat(pricing.bus(LocalDate.of(2027, 1, 4), null).reasons()).isEmpty();
        assertThat(pricing.bus(LocalDate.of(2027, 10, 28), null).reasons()).containsExactly("Diwali");
    }

    @Test
    void aStayIsTheAverageOfItsNights() {
        // Thursday (usual) + Friday + Saturday (+10% each)
        DatePricing.Factor f = pricing.hotel(LocalDate.of(2027, 2, 11), 3, "Nov–Feb", null);
        assertThat(f.value()).isCloseTo(3.2 / 3, within(1e-9));
        assertThat(f.reasons()).containsExactly("weekend nights");
    }

    @Test
    void hotelsAreCheaperOffSeason() {
        // Monday in August, Goa's monsoon
        assertThat(pricing.hotel(LocalDate.of(2027, 8, 9), 2, "Nov–Feb", null).percent()).isEqualTo(-20);
    }

    @Test
    void longWeekendsCostMoreFromTheEveningBefore() {
        // Good Friday, 26 March 2027. The Thursday before is the evening everyone leaves.
        assertThat(pricing.bus(LocalDate.of(2027, 3, 25), null).percent()).isEqualTo(20);
        assertThat(pricing.bus(LocalDate.of(2027, 3, 25), null).reasons()).containsExactly("long weekend");
        assertThat(pricing.bus(LocalDate.of(2027, 3, 28), null).reasons()).containsExactly("weekend rush", "long weekend");
        assertThat(pricing.bus(LocalDate.of(2027, 3, 29), null).percent()).isZero();
    }

    @Test
    void theFestivalCountsWhereBothApply() {
        // 20 to 23 March is a long weekend too
        assertThat(pricing.bus(LocalDate.of(2027, 3, 22), null).reasons()).containsExactly("Holi");
        assertThat(pricing.bus(LocalDate.of(2027, 3, 22), null).percent()).isEqualTo(30);
    }

    @Test
    void aLongWeekendInOneStateIsAnOrdinaryWeekInAnother() {
        // A Tuesday during Onam: 11 to 15 September 2027 are off in Kerala
        LocalDate day = LocalDate.of(2027, 9, 14);
        assertThat(pricing.flight(day, TODAY, "Kerala").reasons()).containsExactly("long weekend");
        assertThat(pricing.flight(day, TODAY, "Goa").reasons()).containsExactly("midweek");
        assertThat(pricing.flight(day, TODAY)).isEqualTo(pricing.flight(day, TODAY, null));
        assertThat(pricing.bus(day, "Kerala").percent()).isEqualTo(20);
        assertThat(pricing.bus(day, "Goa").percent()).isZero();
    }

    @Test
    void hotelsEmptyOnTheLastEvening() {
        // Bakrid: Saturday 15 to Monday 17 May 2027
        assertThat(pricing.hotel(LocalDate.of(2027, 5, 14), 1, "Mar–Jun", null).percent()).isEqualTo(32);
        assertThat(pricing.hotel(LocalDate.of(2027, 5, 16), 1, "Mar–Jun", null).percent()).isEqualTo(20);
        assertThat(pricing.hotel(LocalDate.of(2027, 5, 17), 1, "Mar–Jun", null).percent()).isZero();
    }

    @Test
    void readsBestMonthsAcrossTheYearEnd() {
        assertThat(DatePricing.months("Mar–Apr, Dec–Jan (snow)"))
                .containsExactlyInAnyOrder(Month.MARCH, Month.APRIL, Month.DECEMBER, Month.JANUARY);
        assertThat(DatePricing.months("All year")).isEmpty();
    }
}
