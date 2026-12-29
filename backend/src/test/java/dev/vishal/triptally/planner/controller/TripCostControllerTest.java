package dev.vishal.triptally.planner.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Stream;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

import dev.vishal.triptally.TestcontainersConfiguration;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.Places;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.planner.dto.CityCostsResponse;
import dev.vishal.triptally.planner.dto.PlanRequest;
import dev.vishal.triptally.planner.dto.PlanResponse;
import dev.vishal.triptally.planner.dto.PlanResponse.TravelOptionDto;
import dev.vishal.triptally.planner.dto.TripCostResponse;
import dev.vishal.triptally.planner.dto.TripCostResponse.From;
import dev.vishal.triptally.planner.dto.TripCostResponse.Variant;
import dev.vishal.triptally.planner.dto.TripCostResponse.Way;
import dev.vishal.triptally.planner.service.PlannerService;
import dev.vishal.triptally.planner.service.TripCostService;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
@AutoConfigureMockMvc
class TripCostControllerTest {

    @Autowired
    MockMvc mvc;
    @Autowired
    TripCostService tripCosts;
    @Autowired
    PlannerService planner;
    @Autowired
    CatalogRepository catalog;
    @Autowired
    Places places;

    /** What the planner says when someone opens the trip: the option it shows first. */
    private TravelOptionDto plan(String city, String destination, int people, int days, String tier, String mode) {
        boolean delhi = city.equals("central");
        PlanResponse plan = planner.plan(new PlanRequest(delhi ? city : null, delhi ? null : city, null, null, null, null, destination, people, null, null,
                null, days, tier, mode, null, null, null, null));
        assertThat(plan.selected()).as(destination + " from " + city).isEqualTo(mode);
        return plan.options().stream().filter(option -> option.mode().equals(mode)).findFirst().orElseThrow();
    }

    private List<TripCostResponse> pages() {
        return catalog.findDestinations().stream().map(dest -> tripCosts.to(dest.key())).toList();
    }

    /** The promise of these pages: a tap on any price opens a plan that costs the same. */
    @Test
    void everyPriceIsWhatItsPlanSays() {
        int checked = 0;
        for (TripCostResponse page : pages()) {
            for (From from : page.from()) {
                for (Way way : Stream.of(from.land(), from.flight()).filter(Objects::nonNull).toList()) {
                    TravelOptionDto plan = plan(from.city(), page.destination(), page.people(), way.days(), "standard", way.mode());
                    assertThat(way.perPerson()).as("%s from %s: %s", page.name(), from.name(), way).isEqualTo(plan.perPerson());
                    assertThat(way.hoursOneWay()).isEqualTo(plan.hoursOneWay());
                    assertThat(plan.nights()).isEqualTo(page.nights());
                    checked++;
                }
            }
            List<Variant> variants = new ArrayList<>(page.example().nights());
            variants.addAll(page.example().styles());
            variants.addAll(page.example().groups());
            for (Variant v : variants) {
                TravelOptionDto plan = plan(page.example().city(), page.destination(), v.people(), v.days(), v.tier(), v.mode());
                assertThat(v.perPerson()).as("%s: %s", page.name(), v).isEqualTo(plan.perPerson());
                assertThat(v.nights()).isEqualTo(plan.nights());
                checked++;
            }
        }
        assertThat(checked).isGreaterThan(1500);
    }

    /** Places that go by another name as a start. */
    private static final Map<String, String> ITSELF = Map.of("delhi", "central", "vizag", "visakhapatnam");

    @Test
    void everyPlaceHasAWholePage() {
        assertThat(pages()).hasSizeGreaterThanOrEqualTo(72).allSatisfy(page -> {
            assertThat(page.nights()).isBetween(2, 4);
            // The city itself is left out; otherwise there's a way from everywhere.
            assertThat(page.from()).extracting(From::city).doesNotHaveDuplicates()
                    .containsExactlyInAnyOrderElementsOf(places.bigCities().stream().filter(city -> !city.equals(ITSELF.getOrDefault(page.destination(), page.destination()))).toList());
            assertThat(page.from()).extracting(from -> Stream.of(from.land(), from.flight()).filter(Objects::nonNull).mapToInt(Way::perPerson).min().orElseThrow())
                    .isSorted();
            assertThat(page.example().trip().itinerary()).hasSize(page.example().days());
            assertThat(page.example().trip().lines()).isNotEmpty();
            assertThat(page.example().nights()).hasSize(4).extracting(Variant::nights).contains(page.nights());
            assertThat(page.example().styles()).as(page.name()).extracting(Variant::tier).contains("budget", "standard", "luxury");
            assertThat(page.example().groups()).extracting(Variant::people).containsExactly(1, 2, 4, 6);
            assertThat(page.arrivals()).isNotEmpty();
            assertThat(page.goodMonths()).isNotEmpty().allMatch(month -> month >= 1 && month <= 12);
        });
    }

    /** The example's own price stands in each list of changes, and on the board. */
    @Test
    void theExampleIsOneOfItsOwnVariants() {
        assertThat(pages()).allSatisfy(page -> {
            TripCostResponse.Example example = page.example();
            int price = example.trip().perPerson();
            assertThat(example.nights()).filteredOn(v -> v.nights() == page.nights()).extracting(Variant::perPerson).containsExactly(price);
            assertThat(example.styles()).filteredOn(v -> v.tier().equals("standard")).extracting(Variant::perPerson).containsExactly(price);
            assertThat(example.groups()).filteredOn(v -> v.people() == page.people()).extracting(Variant::perPerson).containsExactly(price);
            assertThat(page.from()).filteredOn(from -> from.city().equals(example.city()))
                    .flatMap(from -> Stream.of(from.land(), from.flight()).filter(Objects::nonNull).map(Way::perPerson).toList()).contains(price);
        });
    }

    @Test
    void aCitysListHasThePricesOfThePages() {
        for (String city : places.bigCities()) {
            CityCostsResponse list = tripCosts.from(city);
            assertThat(list.places()).extracting(CityCostsResponse.Place::destination)
                    .containsExactlyElementsOf(catalog.findDestinations().stream().map(Destination::key).toList());
            assertThat(list.places()).filteredOn(place -> place.land() != null || place.flight() != null).hasSizeGreaterThanOrEqualTo(list.places().size() - 1).allSatisfy(place ->
                    assertThat(tripCosts.to(place.destination()).from()).filteredOn(from -> from.city().equals(city))
                            .containsExactly(new From(city, list.name(), place.land(), place.flight())));
        }
    }

    @Test
    void answersOverHttp() throws Exception {
        mvc.perform(get("/api/trip-costs/goa")).andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Goa")).andExpect(jsonPath("$.nights").value(4)).andExpect(jsonPath("$.people").value(4))
                .andExpect(jsonPath("$.from", hasSize(16))).andExpect(jsonPath("$.example.name").value("Mumbai"))
                .andExpect(jsonPath("$.goodMonths", contains(1, 2, 11, 12))).andExpect(jsonPath("$.pricesCheckedOn").exists());
        mvc.perform(get("/api/trip-costs?city=central")).andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Delhi")).andExpect(jsonPath("$.places", hasSize(catalog.findDestinations().size())));
    }

    @Test
    void saysWhatItDoesntKnow() throws Exception {
        mvc.perform(get("/api/trip-costs/atlantis")).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.destination").value("Unknown destination: atlantis"));
        // Only the big cities: every other start is the planner's work.
        mvc.perform(get("/api/trip-costs?city=nagpur")).andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.city").value("Unknown city: nagpur"));
    }
}
