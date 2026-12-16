package dev.vishal.triptally.planner.engine;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import java.time.LocalDate;
import java.time.Month;

import org.junit.jupiter.api.Test;

class DatePricingTest {

    /** A Tuesday. */
    private static final LocalDate TODAY = LocalDate.of(2026, 12, 15);

    private final DatePricing pricing = new DatePricing();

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
        assertThat(pricing.bus(LocalDate.of(2026, 12, 19)).reasons()).isEmpty();
        assertThat(pricing.bus(LocalDate.of(2026, 12, 31)).reasons()).containsExactly("Christmas & New Year");
        assertThat(pricing.bus(LocalDate.of(2027, 1, 2)).reasons()).containsExactly("Christmas & New Year");
        assertThat(pricing.bus(LocalDate.of(2027, 1, 4)).reasons()).isEmpty();
        assertThat(pricing.bus(LocalDate.of(2027, 10, 28)).reasons()).containsExactly("Diwali");
    }

    @Test
    void aStayIsTheAverageOfItsNights() {
        // Thursday (usual) + Friday + Saturday (+10% each)
        DatePricing.Factor f = pricing.hotel(LocalDate.of(2027, 2, 11), 3, "Nov–Feb");
        assertThat(f.value()).isCloseTo(3.2 / 3, within(1e-9));
        assertThat(f.reasons()).containsExactly("weekend nights");
    }

    @Test
    void hotelsAreCheaperOffSeason() {
        // Monday in August, Goa's monsoon
        assertThat(pricing.hotel(LocalDate.of(2027, 8, 9), 2, "Nov–Feb").percent()).isEqualTo(-20);
    }

    @Test
    void readsBestMonthsAcrossTheYearEnd() {
        assertThat(DatePricing.months("Mar–Apr, Dec–Jan (snow)"))
                .containsExactlyInAnyOrder(Month.MARCH, Month.APRIL, Month.DECEMBER, Month.JANUARY);
        assertThat(DatePricing.months("All year")).isEmpty();
    }
}
