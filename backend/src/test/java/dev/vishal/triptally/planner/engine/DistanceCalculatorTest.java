package dev.vishal.triptally.planner.engine;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import org.junit.jupiter.api.Test;

import dev.vishal.triptally.catalog.model.GeoPoint;

class DistanceCalculatorTest {

    private final DistanceCalculator calc = new DistanceCalculator();

    private static final GeoPoint CONNAUGHT_PLACE = new GeoPoint(28.6315, 77.2167);
    private static final GeoPoint DELHI_AIRPORT_T3 = new GeoPoint(28.5562, 77.1000);
    private static final GeoPoint MUMBAI = new GeoPoint(19.0760, 72.8777);

    @Test
    void samePointIsZeroKmButAtLeastOneRoadKm() {
        assertThat(calc.straightLineKm(CONNAUGHT_PLACE, CONNAUGHT_PLACE)).isZero();
        assertThat(calc.roadKm(CONNAUGHT_PLACE, CONNAUGHT_PLACE)).isEqualTo(1);
    }

    @Test
    void connaughtPlaceToTheAirportIsAbout14KmStraight() {
        assertThat(calc.straightLineKm(CONNAUGHT_PLACE, DELHI_AIRPORT_T3)).isCloseTo(14.1, within(0.3));
        // × 1.3 road factor
        assertThat(calc.roadKm(CONNAUGHT_PLACE, DELHI_AIRPORT_T3)).isEqualTo(18);
    }

    @Test
    void delhiToMumbaiMatchesTheKnownDistance() {
        // ~1,150 km as the crow flies
        assertThat(calc.straightLineKm(CONNAUGHT_PLACE, MUMBAI)).isCloseTo(1150, within(15.0));
    }

    @Test
    void isSymmetric() {
        assertThat(calc.straightLineKm(MUMBAI, CONNAUGHT_PLACE)).isEqualTo(calc.straightLineKm(CONNAUGHT_PLACE, MUMBAI));
    }
}
