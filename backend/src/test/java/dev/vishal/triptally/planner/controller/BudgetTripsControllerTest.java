package dev.vishal.triptally.planner.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.function.BiConsumer;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import dev.vishal.triptally.TestcontainersConfiguration;
import dev.vishal.triptally.catalog.model.Places;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.planner.dto.BudgetTripsRequest;
import dev.vishal.triptally.planner.dto.BudgetTripsResponse;
import dev.vishal.triptally.planner.dto.BudgetTripsResponse.Place;
import dev.vishal.triptally.planner.dto.BudgetTripsResponse.Stay;
import dev.vishal.triptally.planner.dto.BudgetTripsResponse.Way;
import dev.vishal.triptally.planner.dto.PlanRequest;
import dev.vishal.triptally.planner.dto.PlanResponse;
import dev.vishal.triptally.planner.dto.PlanResponse.TravelOptionDto;
import dev.vishal.triptally.planner.engine.NightsThere;
import dev.vishal.triptally.planner.service.BudgetTripsService;
import dev.vishal.triptally.planner.service.PlannerService;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
@AutoConfigureMockMvc
class BudgetTripsControllerTest {

    @Autowired
    MockMvc mvc;
    @Autowired
    BudgetTripsService budgetTrips;
    @Autowired
    PlannerService planner;
    @Autowired
    CatalogRepository catalog;
    @Autowired
    Places places;

    private static BudgetTripsRequest from(String city, int people) {
        boolean delhi = city.equals("central");
        return new BudgetTripsRequest(delhi ? city : null, delhi ? null : city, null, null, null, null, people);
    }

    private Place find(String city, String destination) {
        return budgetTrips.find(from(city, 4)).places().stream().filter(place -> place.destination().equals(destination)).findFirst().orElseThrow();
    }

    private static Stay stay(Place place, String mode, int nights) {
        return place.ways().stream().filter(way -> way.mode().equals(mode)).flatMap(way -> way.stays().stream())
                .filter(stay -> stay.nights() == nights).findFirst().orElseThrow();
    }

    private void everyWay(BiConsumer<Place, Way> check) {
        for (String city : places.bigCities()) {
            budgetTrips.find(from(city, 4)).places().forEach(place -> place.ways().forEach(way -> check.accept(place, way)));
        }
    }

    /** The promise of the page: open a trip, and its plan has the price that was shown. */
    @Test
    void everyPriceIsWhatItsPlanSays() {
        int checked = 0;
        for (BudgetTripsRequest request : List.of(from("central", 4), from("mumbai", 4), from("guwahati", 1), from("nagpur", 7))) {
            for (Place place : budgetTrips.find(request).places()) {
                for (Way way : place.ways()) {
                    for (Stay stay : way.stays()) {
                        for (String style : stay.prices().keySet()) {
                            PlanResponse plan = planner.plan(new PlanRequest(request.zone(), request.city(), null, null, null, null, place.destination(),
                                    request.people(), null, null, null, stay.days(), style, way.mode(), null, null, null, null));
                            TravelOptionDto shown = plan.options().stream().filter(option -> option.mode().equals(plan.selected())).findFirst().orElseThrow();
                            assertThat(shown.mode()).isEqualTo(way.mode());
                            assertThat(stay.prices().get(style)).as("%s, %s by %s: %s", place.name(), style, way.mode(), stay).isEqualTo(shown.perPerson());
                            assertThat(stay.nights()).isEqualTo(shown.nights());
                            assertThat(stay.easierDays()).isEqualTo(shown.easierDays());
                            assertThat(way.hoursOneWay()).isEqualTo(shown.hoursOneWay());
                            checked++;
                        }
                    }
                }
            }
        }
        assertThat(checked).isGreaterThan(1500);
    }

    @Test
    void aStayIsAsLongAsThePlaceNeedsAtMost() {
        everyWay((place, way) -> {
            int enough = NightsThere.enough(catalog.findDestination(place.destination()).orElseThrow());
            assertThat(way.stays()).as(place.name()).isNotEmpty().extracting(Stay::nights).isSorted().doesNotHaveDuplicates()
                    .allMatch(nights -> nights <= enough);
        });
    }

    /** What nobody would call a trip isn't in the list at all, and what's a lot of travelling says so. */
    @Test
    void nobodySpendsMostOfATripOnTheWay() {
        everyWay((place, way) -> assertThat(way.stays()).as(place.name() + " by " + way.mode()).allSatisfy(stay -> {
            boolean byNight = stay.days() > stay.nights() + 1;
            assertThat(stay.days()).isEqualTo(stay.nights() + (byNight ? 3 : 1)); // one night on the way at most
            assertThat(byNight && way.mode().equals("cab")).isFalse();
            assertThat(way.hoursOneWay()).isLessThanOrEqualTo(Math.max(4 * stay.days(), 6 * (stay.days() - 1)));
            if (way.hoursOneWay() != 4 * stay.days()) { // rounded, so it can be a little more than that
                assertThat(stay.tight()).isEqualTo(stay.easierDays() > 0 || way.hoursOneWay() > 4 * stay.days());
            }
        }));
    }

    @Test
    void aDayBetweenTwoNightsOnTheWayNeedsNoHotel() {
        Place ayodhya = find("central", "ayodhya");
        assertThat(stay(ayodhya, "train", 0)).satisfies(stay -> {
            assertThat(stay.days()).isEqualTo(3);
            assertThat(stay.tight()).isTrue();
            assertThat(stay.prices()).containsOnlyKeys("budget");
        });
        assertThat(stay(ayodhya, "train", 1).tight()).isFalse();
        assertThat(stay(ayodhya, "train", 1).prices()).containsOnlyKeys("budget", "standard", "luxury", "premium");
    }

    @Test
    void nobodyFliesToAPlaceThatsCloseByLand() {
        assertThat(find("central", "jaipur").ways()).extracting(Way::mode).contains("train").doesNotContain("flight");
        assertThat(find("mumbai", "jaipur").ways()).extracting(Way::mode).contains("flight");
    }

    /** The days a place needs count a day of travel at each end. From close by there's hardly any. */
    @Test
    void aPlaceCloseByNeedsADayLess() {
        assertThat(stay(find("guwahati", "shillong"), "cab", 2).tight()).isFalse(); // 2½ hours by road
        assertThat(stay(find("kochi", "munnar"), "cab", 2).tight()).isFalse();
        assertThat(stay(find("mumbai", "goa"), "flight", 2)).satisfies(stay -> { // it's quick, but not close
            assertThat(stay.tight()).isTrue();
            assertThat(stay.easierDays()).isEqualTo(4);
        });
    }

    @Test
    void keepsACitysAnswerButNeverSomeonesLocation() {
        assertThat(budgetTrips.find(from("pune", 4))).isSameAs(budgetTrips.find(from("pune", 4)));
        BudgetTripsRequest location = new BudgetTripsRequest(null, null, 18.52, 73.86, null, null, 4);
        BudgetTripsResponse answer = budgetTrips.find(location);
        assertThat(budgetTrips.find(location)).isEqualTo(answer).isNotSameAs(answer);
    }

    private ResultActions ask(String body) throws Exception {
        return mvc.perform(post("/api/budget-trips").contentType(MediaType.APPLICATION_JSON).content(body));
    }

    @Test
    void answersOverHttp() throws Exception {
        ask("{\"city\":\"mumbai\",\"people\":4}").andExpect(status().isOk())
                .andExpect(jsonPath("$.from").value("Mumbai")).andExpect(jsonPath("$.people").value(4)).andExpect(jsonPath("$.places", hasSize(greaterThan(60))))
                .andExpect(jsonPath("$.places[?(@.destination == 'goa')].goodMonths").value(contains(List.of(1, 2, 11, 12))))
                .andExpect(jsonPath("$.places[?(@.destination == 'goa')].ways[?(@.mode == 'train')].stays[?(@.nights == 1)].prices.budget").isNotEmpty())
                // Without a source for fares there's nothing newer to look up
                .andExpect(jsonPath("$..ways[?(@.about == true)]", hasSize(0)));
    }

    @Test
    void startsInATownToo() throws Exception {
        ask("{\"lat\":12.037,\"lng\":75.36,\"town\":\"Taliparamba\",\"people\":2}").andExpect(status().isOk())
                .andExpect(jsonPath("$.from").value("Taliparamba"));
    }

    @Test
    void asksForAStartAndTheNumberOfPeople() throws Exception {
        ask("{}").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.start").value("Pick where you're starting from or share your location"))
                .andExpect(jsonPath("$.errors.people").value("How many people are going?"));
        ask("{\"city\":\"atlantis\",\"people\":4}").andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.city").exists());
    }
}
