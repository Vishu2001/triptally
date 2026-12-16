package dev.vishal.triptally.planner.engine;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import dev.vishal.triptally.catalog.InMemoryCatalogStore;
import dev.vishal.triptally.planner.model.TrainFare;

/** The fare formula against real fares, using the actual fare table from catalog.json. */
class TrainFareCalculatorTest {

    private final TrainFareCalculator calculator = new TrainFareCalculator(InMemoryCatalogStore.liveCatalog());

    @ParameterizedTest(name = "{0} km in {1} ≈ ₹{2}")
    @CsvSource({
            // New Delhi → Dehradun (315 km) and Hazrat Nizamuddin → Madgaon (2,050 km): published Mail/Express fares
            "315, SL, 255", "315, 3A, 690", "315, 2A, 960", "315, 1A, 1620",
            "2050, SL, 760", "2050, 3A, 2000", "2050, 2A, 2900", "2050, 1A, 4900",
    })
    void matchesPublishedFaresWithinFivePercent(int km, String cls, int published) {
        assertThat(calculator.fare(cls, km).total()).isCloseTo(published, within((int) (published * 0.05)));
    }

    @Test
    void addsUpLikeARailwayTicket() {
        TrainFare f = calculator.fare("3A", 1000);
        int beforeRounding = f.baseFare() + f.reservation() + f.superfast() + f.gst();
        assertThat(f.total()).isBetween(beforeRounding, beforeRounding + 4);
        assertThat(f.total() % 5).isZero();
        assertThat(f.gst()).isPositive();
    }

    @Test
    void sleeperHasNoGst() {
        assertThat(calculator.fare("SL", 800).gst()).isZero();
    }

    @Test
    void shortTripsPayTheMinimumDistance() {
        assertThat(calculator.fare("SL", 60)).isEqualTo(calculator.fare("SL", 200));
        assertThat(calculator.fare("SL", 60).km()).isEqualTo(200);
    }

    @Test
    void longerTripsCostLessPerKm() {
        double perKmShort = calculator.fare("3A", 400).baseFare() / 400.0;
        double perKmLong = calculator.fare("3A", 2000).baseFare() / 2000.0;
        assertThat(perKmLong).isLessThan(perKmShort);
    }

    @Test
    void higherClassesCostMore() {
        assertThat(calculator.fare("SL", 1000).total())
                .isLessThan(calculator.fare("3A", 1000).total())
                .isLessThan(calculator.fare("2A", 1000).total())
                .isLessThan(calculator.fare("1A", 1000).total());
    }
}
