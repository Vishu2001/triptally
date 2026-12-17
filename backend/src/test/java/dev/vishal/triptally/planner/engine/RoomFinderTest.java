package dev.vishal.triptally.planner.engine;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import dev.vishal.triptally.planner.model.Party;

class RoomFinderTest {

    private final RoomFinder rooms = new RoomFinder();

    // ₹1000 a room, ₹1300 with an extra bed
    @ParameterizedTest(name = "{0} people: {1} aged 5-11, {2} under 5, extra beds {3} → ₹{4}")
    @CsvSource({
            "3, 1, 0, true,  1300", // the child takes the extra bed
            "3, 1, 0, false, 1300", // or a mattress, where adults can't have one
            "3, 0, 1, true,  1000", // the little one shares the bed
            "4, 1, 1, true,  1300",
            "4, 2, 0, true,  2000", // two rooms beat a room that doesn't exist
            "4, 0, 2, true,  1300", // only one can share the bed
            "5, 1, 0, false, 2300", // 4 adults and a child: one room gets the mattress
            "2, 0, 1, true,  1000",
    })
    void findsTheCheapestRooms(int people, int children, int underFive, boolean extraBeds, int expected) {
        assertThat(rooms.cheapest(new Party(people, children, underFive, 0), 1000, 1.3, extraBeds).cost()).isEqualTo(expected);
    }

    @Test
    void saysWhichRooms() {
        assertThat(rooms.cheapest(new Party(5, 1, 0, 0), 1000, 1.3, true).description())
                .isEqualTo("1 × double room + 1 × room with extra bed (3 people)");
    }
}
