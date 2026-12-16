package dev.vishal.triptally.planner.engine;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class MoneyTest {

    @Test
    void usesIndianDigitGrouping() {
        assertThat(Money.inr(0)).isEqualTo("₹0");
        assertThat(Money.inr(950)).isEqualTo("₹950");
        assertThat(Money.inr(31180)).isEqualTo("₹31,180");
        assertThat(Money.inr(123050)).isEqualTo("₹1,23,050");
        assertThat(Money.inr(12345678.4)).isEqualTo("₹1,23,45,678");
    }
}
