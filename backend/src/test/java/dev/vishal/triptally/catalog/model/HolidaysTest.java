package dev.vishal.triptally.catalog.model;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.InputStream;
import java.time.LocalDate;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

/** holidays.json is typed in by hand once a year: these catch the slips that would quietly give wrong days off. */
class HolidaysTest {

    private static Holidays holidays;
    private static Places places;

    @BeforeAll
    static void read() throws Exception {
        JsonMapper json = JsonMapper.builder().build();
        try (InputStream h = HolidaysTest.class.getResourceAsStream("/catalog/holidays.json");
             InputStream p = HolidaysTest.class.getResourceAsStream("/catalog/places.json")) {
            holidays = json.readerFor(Holidays.class).with(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).readValue(h);
            places = json.readerFor(Places.class).without(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).readValue(p);
        }
    }

    /** A list is found by its state's name, so a misspelt one would never be used. */
    @Test
    void everyListBelongsToAStateWeKnow() {
        assertThat(holidays.lists()).containsKey(Holidays.INDIA);
        assertThat(places.cities().values()).extracting(Places.CityFacts::state)
                .containsAll(holidays.lists().keySet().stream().filter(name -> !name.equals(Holidays.INDIA)).toList());
        assertThat(holidays.listFor("Kerala")).isEqualTo("Kerala");
        assertThat(holidays.listFor("Goa")).isEqualTo(Holidays.INDIA);
        assertThat(holidays.listFor(null)).isEqualTo(Holidays.INDIA);
    }

    @Test
    void everyListIsForTheSameYearAndHasTheNationalHolidays() {
        int year = holidays.lists().get(Holidays.INDIA).days().firstKey().getYear();
        assertThat(holidays.lists()).allSatisfy((name, list) -> {
            assertThat(list.source()).as(name).isNotBlank();
            assertThat(list.days().keySet()).as(name).allMatch(day -> day.getYear() == year)
                    .contains(LocalDate.of(year, 1, 26), LocalDate.of(year, 8, 15), LocalDate.of(year, 10, 2));
            assertThat(days(list, "Good Friday")).as(name).isSubsetOf(days(holidays.lists().get(Holidays.INDIA), "Good Friday"));
        });
    }

    private static Set<LocalDate> days(Holidays.HolidayList list, String name) {
        return list.days().entrySet().stream().filter(e -> e.getValue().equals(name)).map(Map.Entry::getKey).collect(Collectors.toSet());
    }

    /** "Can move by a day" is shown by the holiday's name. */
    @Test
    void theMoonHolidaysAreSpeltAsInTheLists() {
        assertThat(holidays.byTheMoon()).isNotEmpty().allSatisfy(name ->
                assertThat(holidays.lists().get(Holidays.INDIA).days()).containsValue(name));
    }
}
