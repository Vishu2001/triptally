package dev.vishal.triptally.planner.model;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class PartyTest {

    private static final PerHead FLIGHT = PerHead.same(5000).withInfant(3000);

    @Test
    void readsAsBeforeWithoutChildren() {
        assertThat(new Party(3, 0, 0, 0).times(FLIGHT)).isEqualTo("3 × ₹5,000");
    }

    @Test
    void namesEveryAgeThatPaysDifferently() {
        Party family = new Party(5, 1, 1, 1);
        assertThat(family.times(FLIGHT)).isEqualTo("2 adults × ₹5,000 + 1 child × ₹5,000 + 1 toddler × ₹5,000 + 1 infant × ₹3,000");
        assertThat(family.times(PerHead.lapFree(400))).isEqualTo("2 adults × ₹400 + 1 child × ₹400 + 1 toddler free + 1 infant free");
        assertThat(family.total(FLIGHT)).isEqualTo(23000);
    }

    @Test
    void needsSomeoneOlder() {
        assertThat(Party.isPossible(2, 1, 1, 0)).isFalse();
        assertThat(Party.isPossible(3, 1, 1, 1)).isFalse();
        assertThat(Party.isPossible(4, 1, 1, 1)).isTrue();
        assertThat(Party.isPossible(1, null, null, null)).isTrue();
        assertThat(Party.isPossible(1, Integer.MAX_VALUE, Integer.MAX_VALUE, 2)).isFalse();
    }
}
