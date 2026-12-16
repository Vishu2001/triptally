package dev.vishal.triptally.planner.engine;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;

import org.junit.jupiter.api.Test;

class CheapestComboCalculatorTest {

    private final CheapestComboCalculator calculator = new CheapestComboCalculator();

    private static final SeatUnit SEDAN = new SeatUnit("Sedan", 4, 2500);
    private static final SeatUnit SUV = new SeatUnit("SUV", 6, 3500);
    private static final SeatUnit TEMPO = new SeatUnit("Tempo", 12, 6000);

    @Test
    void threePeopleFitInOneSedan() {
        assertThat(calculator.cheapest(3, List.of(SEDAN, SUV, TEMPO)))
                .isEqualTo(new Combo(2500, "1 × Sedan"));
    }

    @Test
    void fivePeopleTakeOneSuvNotTwoSedans() {
        assertThat(calculator.cheapest(5, List.of(SEDAN, SUV, TEMPO)))
                .isEqualTo(new Combo(3500, "1 × SUV"));
    }

    @Test
    void tenPeopleMixVehicles() {
        // SUV + Sedan (6000) ties the tempo; 2 SUVs would be 7000
        assertThat(calculator.cheapest(10, List.of(SEDAN, SUV, TEMPO)).cost()).isEqualTo(6000);
    }

    @Test
    void threePeopleShareARoomWithAnExtraBed() {
        SeatUnit dbl = new SeatUnit("double room", 2, 3000);
        SeatUnit triple = new SeatUnit("room with extra bed", 3, 3900);
        assertThat(calculator.cheapest(3, List.of(dbl, triple))).isEqualTo(new Combo(3900, "1 × room with extra bed"));
        assertThat(calculator.cheapest(4, List.of(dbl, triple))).isEqualTo(new Combo(6000, "2 × double room"));
    }

    @Test
    void rejectsAnEmptyGroup() {
        assertThatThrownBy(() -> calculator.cheapest(0, List.of(SEDAN))).isInstanceOf(IllegalArgumentException.class);
    }
}
