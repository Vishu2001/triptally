package dev.vishal.triptally.catalog.model;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.InputStream;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import tools.jackson.databind.json.JsonMapper;

/** Every city and destination in the catalog needs its facts in places.json: adding one without them should fail here. */
class PlacesTest {

    private static Catalog catalog;
    private static Places places;

    @BeforeAll
    static void read() throws Exception {
        JsonMapper json = JsonMapper.builder().build();
        try (InputStream c = PlacesTest.class.getResourceAsStream("/catalog/catalog.json");
             InputStream p = PlacesTest.class.getResourceAsStream("/catalog/places.json")) {
            catalog = json.readerFor(Catalog.class).without(tools.jackson.databind.DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).readValue(c);
            places = json.readerFor(Places.class).without(tools.jackson.databind.DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).readValue(p);
        }
    }

    @Test
    void everyCityHasAnAirportAndDistances() {
        assertThat(catalog.cities()).isNotEmpty().allSatisfy(city -> {
            Places.CityFacts facts = places.cities().get(city.key());
            assertThat(facts).as(city.name()).isNotNull();
            assertThat(places.airports()).containsKey(facts.airport());
            assertThat(facts.roadKm().keySet()).containsAll(catalog.destinations().stream().map(Destination::key).toList());
        });
    }

    @Test
    void everyDestinationHasAnAirportToFlyInto() {
        assertThat(catalog.destinations()).isNotEmpty().allSatisfy(dest -> {
            Places.DestinationFacts facts = places.destinations().get(dest.key());
            assertThat(facts).as(dest.name()).isNotNull();
            assertThat(places.airports()).containsKey(facts.airport());
            assertThat(dest.route(TravelMode.FLIGHT).isPresent() || facts.fly() != null).as(dest.name() + " by air").isTrue();
            assertThat(!facts.byRoad() || dest.route(TravelMode.BUS).isPresent() || facts.bus() != null).as(dest.name() + " by bus").isTrue();
        });
    }

    /** The page of a place has its price from each of these cities, and a whole trip from its main one. */
    @Test
    void everyDestinationHasABigCityItsVisitorsComeFrom() {
        assertThat(places.bigCities()).hasSize(16).doesNotHaveDuplicates().allSatisfy(key ->
                assertThat(catalog.cities().stream().anyMatch(c -> c.key().equals(key)) || catalog.zones().stream().anyMatch(z -> z.key().equals(key)))
                        .as(key).isTrue());
        assertThat(places.destinations().values()).allSatisfy(facts -> assertThat(places.bigCities()).contains(facts.mainCity()));
    }

    @Test
    void theFarDaysAreDaysOfThatPlace() {
        assertThat(catalog.destinations()).allSatisfy(dest ->
                assertThat(dest.sights().stream().map(SightDay::title).toList()).as(dest.name()).containsAll(places.destinations().get(dest.key()).farDays()));
    }

    @Test
    void savedFlightsAreBelievable() {
        assertThat(places.flights()).allSatisfy((route, f) -> {
            assertThat(places.airports()).containsKeys(route.split("-"));
            assertThat(f.get(0)).as(route + " fare").isBetween(1500, 25000);
            assertThat(f.get(1)).as(route + " stops").isBetween(0, 1);
            assertThat(f.get(2)).as(route + " minutes").isBetween(40, 720);
        });
    }

    @Test
    void directFlightsAreBetweenAirportsWeKnow() {
        assertThat(places.directFlights()).isNotEmpty().allSatisfy((from, others) -> {
            assertThat(places.airports()).containsKey(from).containsKeys(others.toArray(String[]::new));
            assertThat(others).doesNotContain(from);
        });
        assertThat(places.fliesDirect("BOM", "VTZ")).isTrue();
        assertThat(places.fliesDirect("VTZ", "BOM")).isTrue();
        assertThat(places.fliesDirect("PAT", "AGX")).isFalse();
    }

    /** The bus rules are found by state name, so a misspelt one would quietly go missing. */
    @Test
    void everyStateBusRuleBelongsToAStateWeKnow() throws Exception {
        try (InputStream in = PlacesTest.class.getResourceAsStream("/catalog/child-fares.json")) {
            ChildFares fares = JsonMapper.builder().build().readerFor(ChildFares.class)
                    .without(tools.jackson.databind.DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).readValue(in);
            assertThat(places.cities().values()).extracting(Places.CityFacts::state).doesNotContainNull()
                    .containsAll(fares.stateBuses().stream().map(ChildFares.StateBus::state).toList());
            assertThat(fares.sources()).containsKeys("train", "childFlight", "privateBus", "monuments");
        }
    }
}
