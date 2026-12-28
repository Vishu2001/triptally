package dev.vishal.triptally.planner.engine;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.InputStream;
import java.util.List;
import java.util.Set;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import dev.vishal.triptally.catalog.model.Catalog;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.Places;
import dev.vishal.triptally.planner.engine.ItineraryBuilder.Journey;
import dev.vishal.triptally.planner.model.PlanEdits;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

/** The stop on the last morning, before they leave: something close by, with the real places. */
class ItineraryBuilderTest {

    private static final String QUICK = "Quick morning stop: ";

    private static Catalog catalog;
    private static ItineraryBuilder builder;

    @BeforeAll
    static void read() throws Exception {
        JsonMapper json = JsonMapper.builder().disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).build();
        try (InputStream c = ItineraryBuilderTest.class.getResourceAsStream("/catalog/catalog.json");
             InputStream p = ItineraryBuilderTest.class.getResourceAsStream("/catalog/places.json")) {
            catalog = json.readValue(c, Catalog.class);
            builder = new ItineraryBuilder(json.readValue(p, Places.class));
        }
    }

    @Test
    void aShortTripGetsTheNextPlaceOnTheList() {
        assertThat(lastMorning("jaipur", 4, Set.of())).containsExactly("Albert Hall Museum");
        assertThat(lastMorning("jaipur", 4, Set.of("Albert Hall Museum"))).containsExactly("Patrika Gate photos");
    }

    /** Khardung La and Pangong Lake are hours away from Leh. */
    @Test
    void nothingFarAwayIsAQuickStop() {
        assertThat(lastMorning("leh", 4, Set.of())).isEmpty();
        assertThat(lastMorning("leh", 5, Set.of())).isEmpty();
        assertThat(lastMorning("andaman", 5, Set.of())).isEmpty();
    }

    /** Cherrapunji and Dawki are too far, but Umiam Lake is on the way back to Guwahati. */
    @Test
    void aFarDayIsPassedOverForACloserOne() {
        assertThat(lastMorning("shillong", 3, Set.of())).containsExactly("Umiam Lake");
        assertThat(lastMorning("srinagar", 3, Set.of())).containsExactly("Jamia Masjid & old city");
    }

    @Test
    void aTripWithTimeForEverythingNeedsNone() {
        assertThat(lastMorning("jaipur", 5, Set.of())).isEmpty();
    }

    private static List<String> lastMorning(String place, int days, Set<String> skip) {
        Destination dest = catalog.destinations().stream().filter(d -> d.key().equals(place)).findFirst().orElseThrow();
        var plan = builder.build(dest, new Journey("Flight", "the airport", "there", 4, 0, days), new PlanEdits(skip, List.of()), 1);
        return plan.days().getLast().items().stream().filter(item -> item.startsWith(QUICK)).map(item -> item.substring(QUICK.length())).toList();
    }
}
