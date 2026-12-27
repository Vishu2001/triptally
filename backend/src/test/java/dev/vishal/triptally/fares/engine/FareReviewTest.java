package dev.vishal.triptally.fares.engine;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

import org.junit.jupiter.api.Test;

import dev.vishal.triptally.fares.model.FareCheck;
import dev.vishal.triptally.fares.model.FareCheck.Status;
import dev.vishal.triptally.planner.engine.DatePricing;
import dev.vishal.triptally.planner.engine.RealLongWeekends;

/** One bad night, or a few expensive days, must not change the price on the site. */
class FareReviewTest {

    private static final LocalDate TODAY = LocalDate.of(2027, 6, 7); // a Monday, with no festival or long weekend in the weeks used below
    private static final LocalDate MONDAY = TODAY.plusWeeks(5);

    private final DatePricing pricing = new DatePricing(RealLongWeekends.read());
    private final FareReview review = new FareReview(pricing);

    /** Fares on consecutive Mondays far enough ahead that DatePricing leaves them alone. */
    private static Map<LocalDate, Integer> fares(int... prices) {
        Map<LocalDate, Integer> fares = new TreeMap<>();
        for (int i = 0; i < prices.length; i++) {
            fares.put(MONDAY.plusWeeks(i), prices[i]);
        }
        return fares;
    }

    private FareCheck review(Map<LocalDate, Integer> fares, List<Integer> earlier) {
        return review.review("goa", fares, earlier, 5000, TODAY);
    }

    @Test
    void aFewExpensiveDaysDontMoveTheUsualFare() {
        FareCheck check = review(fares(5800, 6000, 6200, 26000, 5900), List.of());
        assertThat(check.fare()).isEqualTo(6000);
        assertThat(check.status()).isEqualTo(Status.ACCEPTED);
    }

    @Test
    void holdsASuddenJump() {
        FareCheck check = review(fares(20000, 20500, 19800, 20100, 20200), List.of(5100, 5000, 5200));
        assertThat(check.status()).isEqualTo(Status.HELD);
    }

    @Test
    void believesAJumpOnTheThirdNightInARow() {
        Map<LocalDate, Integer> high = fares(9000, 9100, 8900, 9000, 9050);
        assertThat(review(high, List.of(9000, 5000, 5100, 5000)).status()).isEqualTo(Status.HELD);
        assertThat(review(high, List.of(9000, 9100, 5000, 5100)).status()).isEqualTo(Status.ACCEPTED);
    }

    @Test
    void aSpikeThatPassesNeverShows() {
        // High last night, normal again tonight.
        FareCheck check = review(fares(5100, 5000, 5200, 5100, 5000), List.of(20000, 5000, 5100));
        assertThat(check.status()).isEqualTo(Status.ACCEPTED);
        assertThat(check.fare()).isEqualTo(5100);
    }

    @Test
    void saysNothingFromTooFewDays() {
        FareCheck check = review(fares(5800, 6000, 6200, 6100), List.of());
        assertThat(check.status()).isEqualTo(Status.TOO_FEW);
        assertThat(check.fare()).isNull();
    }

    @Test
    void takesOutWhatTheDateAdds() {
        // Tickets for this week cost more because they're booked late: 40% on top of a usual ₹5,000.
        Map<LocalDate, Integer> soon = new TreeMap<>();
        for (int i = 1; i <= 7; i++) {
            LocalDate day = TODAY.plusDays(i);
            soon.put(day, (int) Math.round(5000 * pricing.flight(day, TODAY).value()));
        }
        assertThat(review(soon, List.of()).fare()).isEqualTo(5000);
    }
}
