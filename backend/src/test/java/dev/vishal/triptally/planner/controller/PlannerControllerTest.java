package dev.vishal.triptally.planner.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.endsWith;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasItems;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.lessThanOrEqualTo;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

import org.assertj.core.data.Offset;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import com.jayway.jsonpath.JsonPath;

import dev.vishal.triptally.TestcontainersConfiguration;
import dev.vishal.triptally.planner.dto.TripDay;

/** Full-stack HTTP tests: controller → service → engine → catalog.json, plus error handling. */
@SpringBootTest
@Import(TestcontainersConfiguration.class)
@AutoConfigureMockMvc
class PlannerControllerTest {

    @Autowired
    MockMvc mvc;

    private ResultActions postJson(String path, String body) throws Exception {
        return mvc.perform(post(path).contentType(MediaType.APPLICATION_JSON).content(body));
    }

    @Test
    void catalogListsTheFormOptions() throws Exception {
        mvc.perform(get("/api/catalog"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.destinations", hasSize(org.hamcrest.Matchers.greaterThanOrEqualTo(72))))
                .andExpect(jsonPath("$.destinations[?(@.key == 'shimla')].state").value("Himachal Pradesh"))
                .andExpect(jsonPath("$.tiers[0].key").value("budget"))
                // the form greys out ways that don't exist: no flights to Shimla
                .andExpect(jsonPath("$.destinations[?(@.key == 'shimla')].modes").value(
                        org.hamcrest.Matchers.contains(java.util.List.of("train", "bus", "cab"))));
    }

    @Test
    void plansAMussoorieTripAndPicksTheCheapestMode() throws Exception {
        postJson("/api/plans", """
                {"zone":"south","destination":"mussoorie","people":3,"days":3,"tier":"standard","mode":"any"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.destination.name").value("Mussoorie"))
                .andExpect(jsonPath("$.options", hasSize(4)))
                .andExpect(jsonPath("$.selected").value("train"))
                .andExpect(jsonPath("$.cheapest").value("train"))
                .andExpect(jsonPath("$.fastest").value("flight"))
                // 3 people share one room with an extra bed
                .andExpect(jsonPath("$.options[0].lines[?(@.group == 'Stay')].detail").value(
                        org.hamcrest.Matchers.contains(org.hamcrest.Matchers.startsWith("1 × room with extra bed"))))
                .andExpect(jsonPath("$.options[0].itinerary", hasSize(3)))
                // a 4th person makes the shared cab and rooms cheaper per head
                .andExpect(jsonPath("$.tip").value(org.hamcrest.Matchers.containsString("with 4 people")));
    }

    @Test
    void aRoadTripStartsAtTheirDoorSoNoOneLeavesHomeForHome() throws Exception {
        postJson("/api/plans", """
                {"zone":"south","destination":"corbett","people":4,"days":3,"tier":"standard","mode":"any"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.options[?(@.mode == 'cab')].itinerary[0].items[0]").value(org.hamcrest.Matchers.contains("Leave home early")))
                .andExpect(jsonPath("$.options[?(@.mode == 'train')].itinerary[0].items[0]").value(
                        org.hamcrest.Matchers.contains(org.hamcrest.Matchers.startsWith("Leave home early for "))));
    }

    @Test
    void eachDaySaysWhatItsTicketsCostAndTogetherTheyMatchTheBill() throws Exception {
        String trip = """
                {"zone":"south","destination":"goa","people":4,"days":6,"tier":"%s","mode":"train"%s}
                """;
        for (String tier : List.of("standard", "premium")) {
            for (String edits : List.of("", ",\"skip\":[\"Fort Aguada\"],\"extras\":[{\"name\":\"My stop\",\"feePerPerson\":250,\"slot\":1}]")) {
                String json = postJson("/api/plans", trip.formatted(tier, edits)).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
                String train = "$.options[?(@.mode == 'train')]";
                List<Integer> days = JsonPath.read(json, train + ".itinerary[*].ticketsPerPerson");
                List<Integer> bill = JsonPath.read(json, train + ".lines[?(@.group == 'Sightseeing')].amount");
                int each = bill.stream().mapToInt(Integer::intValue).sum() / 4;
                assertThat(each).isPositive();
                // Each day is rounded on its own, so they can be a rupee or two off.
                assertThat(days.stream().mapToInt(Integer::intValue).sum()).isCloseTo(each, Offset.offset(2));
            }
        }
    }

    @Test
    void separatesTheFlightItselfFromTheDoorToDoorTime() throws Exception {
        // Delhi → Varanasi: about 1.5h in the air, but about 3h door to door (airport, check-in, transfer).
        postJson("/api/plans", """
                {"zone":"central","destination":"varanasi","people":2,"days":3,"tier":"premium","mode":"flight"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.options[?(@.mode == 'flight')].travelHours").value(org.hamcrest.Matchers.contains(1.5)))
                .andExpect(jsonPath("$.options[?(@.mode == 'flight')].hoursOneWay").value(org.hamcrest.Matchers.contains(3.0)));
    }

    @Test
    void leavesAnOpenDayWhenTheTripOutlastsTheSuggestions() throws Exception {
        // Mussoorie has 3 suggested days; 6 days by road = travel, 3 sights, 1 open day, home.
        postJson("/api/plans", """
                {"zone":"central","destination":"mussoorie","people":2,"days":6,"tier":"standard","mode":"cab"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.options[?(@.mode == 'cab')].itinerary[4].title").value(org.hamcrest.Matchers.contains("Open day")))
                .andExpect(jsonPath("$.options[?(@.mode == 'cab')].itinerary[4].type").value(org.hamcrest.Matchers.contains("free")));
    }

    @Test
    void putsTheTravellersOwnPlaceOnTheDayTheyPickedAndBillsIt() throws Exception {
        postJson("/api/plans", """
                {"zone":"central","destination":"mussoorie","people":2,"days":6,"tier":"standard","mode":"cab",
                 "extras":[{"name":"Dhanaulti day trip","feePerPerson":300,"slot":3}]}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.options[?(@.mode == 'cab')].itinerary[4].title").value(org.hamcrest.Matchers.contains("Your own day")))
                .andExpect(jsonPath("$.options[?(@.mode == 'cab')].itinerary[4].items[0]").value(org.hamcrest.Matchers.contains("Dhanaulti day trip")))
                .andExpect(jsonPath("$.options[?(@.mode == 'cab')].lines[?(@.label == 'Your own places')].amount").value(org.hamcrest.Matchers.contains(600)));
    }

    @Test
    void dropsRemovedStopsAndTheirShareOfTheFee() throws Exception {
        String all = """
                {"zone":"central","destination":"mussoorie","people":2,"days":6,"tier":"standard","mode":"cab",
                 "skip":["Ropeway to Gun Hill for Doon valley views","Stroll Mall Road & Camel's Back Road at sunset","Dinner at a Mall Road café","Company Garden"]}
                """;
        postJson("/api/plans", all)
                .andExpect(status().isOk())
                // Every stop of day 2 removed: it opens up for the traveller's own places.
                .andExpect(jsonPath("$.options[?(@.mode == 'cab')].itinerary[1].title").value(org.hamcrest.Matchers.contains("Open day")))
                .andExpect(jsonPath("$.options[?(@.mode == 'cab')].itinerary[3].items").value(org.hamcrest.Matchers.contains(
                        org.hamcrest.Matchers.not(org.hamcrest.Matchers.hasItem("Company Garden")))));
    }

    @Test
    void offersMorePlacesThatAreNotAlreadyInTheDays() throws Exception {
        postJson("/api/plans", """
                {"zone":"central","destination":"mussoorie","people":2,"days":4,"tier":"standard","mode":"any"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.destination.morePlaces[0].name").value("Dhanaulti & Eco Park"))
                .andExpect(jsonPath("$.destination.morePlaces[*].feePerPerson").value(everyItem(org.hamcrest.Matchers.greaterThanOrEqualTo(0))))
                .andExpect(jsonPath("$.destination.morePlaces[*].name").value(org.hamcrest.Matchers.not(org.hamcrest.Matchers.hasItem("Company Garden"))));
    }

    @Test
    void recommendsEnoughDaysToSeeEverySuggestedPlace() throws Exception {
        // Mussoorie: 3 sightseeing days + a travel day each way = 5 (its "ideal" of 3 would skip two of them).
        mvc.perform(get("/api/catalog"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.destinations[?(@.key == 'mussoorie')].recommendedDays").value(org.hamcrest.Matchers.contains(5)))
                .andExpect(jsonPath("$.destinations[?(@.key == 'mussoorie')].minDays").value(org.hamcrest.Matchers.contains(2)))
                .andExpect(jsonPath("$.destinations[*].recommendedDays").value(everyItem(lessThanOrEqualTo(15))));
    }

    @Test
    void rejectsAnUnrealisticTicketPrice() throws Exception {
        postJson("/api/plans", """
                {"zone":"central","destination":"mussoorie","people":2,"days":4,"tier":"standard","mode":"any",
                 "extras":[{"name":"Something","feePerPerson":50000,"slot":0}]}
                """)
                .andExpect(status().isBadRequest());
    }

    @Test
    void fallsBackToTheCheapestWhenTheRequestedModeDoesNotExist() throws Exception {
        postJson("/api/plans", """
                {"zone":"east","destination":"goa","people":2,"days":5,"tier":"budget","mode":"bus"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.selected").value("train"))
                .andExpect(jsonPath("$.note").value(org.hamcrest.Matchers.startsWith("Bus doesn't work")));
    }

    @Test
    void explainsWhenTheRequestedModeIsTooSlowForTheDays() throws Exception {
        // The Goa train takes ~29h door to door, so it needs 4+ days; 3 days only works by flight
        postJson("/api/plans", """
                {"zone":"east","destination":"goa","people":2,"days":3,"tier":"standard","mode":"train"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.selected").value("flight"))
                .andExpect(jsonPath("$.note").value(org.hamcrest.Matchers.containsString("needs at least 4 days")));
    }

    @Test
    void rejectsInvalidInputWithFieldErrors() throws Exception {
        postJson("/api/plans", """
                {"zone":"south","destination":"mussoorie","people":0,"days":3,"tier":"standard","mode":"boat"}
                """)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.people").value("At least 1 person"))
                .andExpect(jsonPath("$.errors.mode").exists());
    }

    @Test
    void rejectsAnUnknownDestination() throws Exception {
        postJson("/api/plans", """
                {"zone":"south","destination":"atlantis","people":2,"days":3,"tier":"standard"}
                """)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.destination").exists());
    }

    @Test
    void suggestsMountainTripsWithinBudget() throws Exception {
        postJson("/api/suggestions", """
                {"zone":"central","people":4,"days":3,"tier":"standard","vibe":"mountains","budgetPerPerson":15000}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0:3].key", hasItems("mussoorie", "nainital", "shimla")))
                .andExpect(jsonPath("$[*].key", not(hasItem("agra"))))
                .andExpect(jsonPath("$[0:3].reasons[-1]", everyItem(is("Fits your budget"))))
                .andExpect(jsonPath("$[0:3].perPerson", everyItem(lessThanOrEqualTo(15000))));
    }

    @Test
    void aBudgetThatsTooSmallStillGetsTheCheapestPlaces() throws Exception {
        String list = postJson("/api/suggestions", """
                {"zone":"central","people":4,"days":3,"tier":"standard","vibe":"beach","budgetPerPerson":5000}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(4)))
                .andExpect(jsonPath("$[*].reasons[-1]", everyItem(endsWith(" over your budget"))))
                .andReturn().getResponse().getContentAsString();
        assertThat(JsonPath.<List<Integer>>read(list, "$[*].perPerson")).isSorted();
    }

    @Test
    void aShortDriveComesBeforeAFlightAcrossTheCountry() throws Exception {
        postJson("/api/suggestions", """
                {"city":"guwahati","people":4,"days":3,"tier":"standard"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].key").value("shillong"))
                .andExpect(jsonPath("$[0].reasons", hasSize(0)))
                .andExpect(jsonPath("$[?(@.key == 'darjeeling')].reasons[0]").value(org.hamcrest.Matchers.contains("One day there, both nights on the way")));
    }

    @Test
    void aWeekIsForAPlaceWithEnoughToSee() throws Exception {
        String list = postJson("/api/suggestions", """
                {"zone":"central","people":4,"days":7,"tier":"standard"}
                """).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        assertThat(JsonPath.<List<String>>read(list, "$[*].key")).startsWith("manali").doesNotContain("agra", "amritsar");
    }

    @Test
    void suggestsOnlyTheWayTheyWantToTravel() throws Exception {
        for (String mode : List.of("train", "flight")) {
            postJson("/api/suggestions", """
                    {"city":"pune","people":4,"days":5,"tier":"budget","mode":"%s"}
                    """.formatted(mode))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$", hasSize(8)))
                    .andExpect(jsonPath("$[*].mode", everyItem(is(mode))));
        }
    }

    /** One tap on a suggestion opens its plan, which has the same price. */
    @Test
    void aSuggestionCostsWhatItsPlanSays() throws Exception {
        for (String trip : List.of("\"zone\":\"central\",\"people\":4,\"days\":3,\"tier\":\"standard\"",
                "\"city\":\"mumbai\",\"people\":3,\"children\":1,\"days\":4,\"tier\":\"budget\"",
                "\"city\":\"kochi\",\"people\":2,\"days\":2,\"tier\":\"luxury\",\"startDate\":\"%s\"".formatted(aMonday()))) {
            String list = postJson("/api/suggestions", "{" + trip + "}").andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
            List<java.util.Map<String, Object>> suggestions = JsonPath.read(list, "$");
            assertThat(suggestions).isNotEmpty();
            for (java.util.Map<String, Object> s : suggestions) {
                String way = "$.options[?(@.mode == '%s')]".formatted(s.get("mode"));
                postJson("/api/plans", "{%s,\"destination\":\"%s\",\"mode\":\"%s\"}".formatted(trip, s.get("key"), s.get("mode")))
                        .andExpect(jsonPath("$.selected").value(s.get("mode")))
                        .andExpect(jsonPath(way + ".perPerson").value(s.get("perPerson")))
                        .andExpect(jsonPath(way + ".nights").value(s.get("nights")));
            }
        }
    }

    @Test
    void refusesAKindOfTripItDoesntKnow() throws Exception {
        postJson("/api/suggestions", """
                {"zone":"central","people":2,"days":3,"tier":"standard","vibe":"moon"}
                """).andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.vibe").value("Unknown vibe: moon"));
    }

    @Test
    void aPlaceCloseByIsNotTightWithADayLess() throws Exception {
        // Munnar wants 4 days, with a day of travel at each end. From Kochi it's 4 hours by road
        postJson("/api/plans", """
                {"city":"kochi","destination":"munnar","people":4,"days":3,"tier":"standard","mode":"cab"}
                """).andExpect(jsonPath("$.options[3].easierDays").value(0));
        postJson("/api/plans", """
                {"city":"bengaluru","destination":"munnar","people":4,"days":3,"tier":"standard","mode":"cab"}
                """).andExpect(jsonPath("$.options[3].easierDays").value(4));
    }

    @Test
    void plansFromTheTravellersGpsLocation() throws Exception {
        // Saket, South Delhi
        postJson("/api/plans", """
                {"lat":28.5245,"lng":77.2066,"destination":"mussoorie","people":3,"days":3,"tier":"standard","mode":"train"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.from").value("Your current location (near South Delhi (Saket, Hauz Khas))"))
                .andExpect(jsonPath("$.startZone").value("south"))
                .andExpect(jsonPath("$.fromLocation").value(true))
                // Saket → New Delhi station: ~13 km straight × 1.3 road factor
                .andExpect(jsonPath("$.options[0].lines[0].detail").value(org.hamcrest.Matchers.endsWith("17 km each way")));
    }

    @Test
    void zonePlansReportTheirOwnZoneForShareLinks() throws Exception {
        postJson("/api/plans", """
                {"zone":"noida","destination":"agra","people":2,"days":2,"tier":"budget"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.startZone").value("noida"))
                .andExpect(jsonPath("$.fromLocation").value(false));
    }

    @Test
    void refusesLocationsFarFromEveryCity() throws Exception {
        // Kavaratti, in the sea 330 km from Kannur
        postJson("/api/plans", """
                {"lat":10.566,"lng":72.642,"destination":"goa","people":2,"days":5,"tier":"standard"}
                """)
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.title").value("Outside service area"))
                .andExpect(jsonPath("$.errors.location").value(org.hamcrest.Matchers.containsString("Kannur")));
    }

    @Test
    void plansATripFromAnotherCityByEveryWay() throws Exception {
        postJson("/api/plans", """
                {"city":"mumbai","destination":"goa","people":2,"days":5,"tier":"standard"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.from").value("Mumbai"))
                .andExpect(jsonPath("$.startCity").value("mumbai"))
                .andExpect(jsonPath("$.startZone").doesNotExist())
                .andExpect(jsonPath("$.fromCode").value("BOM"))
                .andExpect(jsonPath("$.selected").value("train"))
                .andExpect(jsonPath("$.options[0].lines[1].label").value("Train: Mumbai CSMT → Madgaon"))
                .andExpect(jsonPath("$.options[0].lines[1].detail").value(org.hamcrest.Matchers.containsString("(estimated)")))
                .andExpect(jsonPath("$.options[*].available").value(org.hamcrest.Matchers.contains(true, true, true, true)))
                .andExpect(jsonPath("$.options[1].lines[1].label").value("Bus: Mumbai bus stand → Panaji (Goa) bus stand"))
                .andExpect(jsonPath("$.options[1].lines[1].detail").value(org.hamcrest.Matchers.containsString("estimated fare")))
                .andExpect(jsonPath("$.options[2].lines[0].detail").value(org.hamcrest.Matchers.containsString("19 km each way")))
                .andExpect(jsonPath("$.options[2].lines[1].label").value("Flight: Mumbai Airport → Goa Airport"))
                .andExpect(jsonPath("$.options[3].lines[0].detail").value(org.hamcrest.Matchers.containsString("535 km each way")));
    }

    @Test
    void placesWithoutATrainCanBeReachedFromFarAway() throws Exception {
        postJson("/api/plans", """
                {"city":"mumbai","destination":"manali","people":4,"days":5,"tier":"standard"}
                """)
                .andExpect(jsonPath("$.selected").value("flight"))
                .andExpect(jsonPath("$.options[2].nights").value(4))
                .andExpect(jsonPath("$.options[2].lines[1].label").value("Flight: Mumbai Airport → Chandigarh Airport"))
                .andExpect(jsonPath("$.options[3].reason").value("Too far by road: about 1,870 km each way"));
        // Shimla has no flights from Delhi, but from the south the way there is through Chandigarh.
        postJson("/api/plans", """
                {"city":"chennai","destination":"shimla","people":4,"days":6,"tier":"standard","mode":"flight"}
                """)
                .andExpect(jsonPath("$.selected").value("flight"))
                .andExpect(jsonPath("$.options[2].lines[2].label").value("Chandigarh → Shimla"));
    }

    @Test
    void aShortRoadTripIsChargedTheCabsMinimum() throws Exception {
        postJson("/api/plans", """
                {"city":"chandigarh","destination":"shimla","people":4,"days":3,"tier":"standard","mode":"cab"}
                """)
                .andExpect(jsonPath("$.options[3].lines[0].detail").value(org.hamcrest.Matchers.containsString("118 km each way")))
                .andExpect(jsonPath("$.options[3].lines[0].detail").value(org.hamcrest.Matchers.containsString("charge at least 180 km")))
                .andExpect(jsonPath("$.options[3].lines[0].amount").value((180 * 14 + 400) * 2))
                .andExpect(jsonPath("$.options[2].reason").value("Too close to fly"));
        // Gwalior has flights to Delhi, but nobody flies there to drive 215 km back to Agra.
        postJson("/api/plans", """
                {"city":"gwalior","destination":"agra","people":4,"days":3,"tier":"standard"}
                """)
                .andExpect(jsonPath("$.options[2].reason").value("Too close to fly"));
    }

    @Test
    void aSplitCityFliesFromTheAirportPeopleUse() throws Exception {
        postJson("/api/plans", """
                {"city":"ludhiana","destination":"goa","people":2,"days":5,"tier":"standard","mode":"flight"}
                """)
                .andExpect(jsonPath("$.fromCode").value("IXC"))
                .andExpect(jsonPath("$.options[2].lines[0].label").value("Home ↔ Chandigarh Airport"));
    }

    @Test
    void theFormKnowsWhichWaysWorkFromEachCity() throws Exception {
        String catalog = mvc.perform(get("/api/catalog")).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        assertThat(ways(catalog, "mumbai", "manali")).isEqualTo(FLIGHT);
        assertThat(ways(catalog, "mumbai", "goa")).isEqualTo(TRAIN + BUS + FLIGHT + CAB);
        assertThat(ways(catalog, "jaipur", "jaipur")).isZero();
        assertThat(ways(catalog, "lucknow", "lakshadweep")).isEqualTo(FLIGHT);
        int places = JsonPath.<List<String>>read(catalog, "$.destinations[*].key").size();
        assertThat(JsonPath.<List<String>>read(catalog, "$.cities[*].ways")).hasSizeGreaterThan(290).allSatisfy(ways -> assertThat(ways).matches("[0-9a-f]{" + places + "}"));
    }

    private static final int TRAIN = 1, BUS = 2, FLIGHT = 4, CAB = 8;

    /** The ways from a city to a place, added up. */
    private static int ways(String catalog, String city, String place) {
        List<String> places = JsonPath.read(catalog, "$.destinations[*].key"), ways = JsonPath.read(catalog, "$.cities[?(@.key=='%s')].ways".formatted(city));
        return Character.digit(ways.getFirst().charAt(places.indexOf(place)), 16);
    }

    /** In a straight line it's 330 km from Kolkata to Agartala, but Bangladesh is in between. The sea is, from Mumbai to Dwarka. */
    @Test
    void trainsAndCabsGoAroundBangladeshAndTheGulf() throws Exception {
        postJson("/api/plans", """
                {"city":"kolkata","destination":"agartala","people":2,"days":10,"tier":"standard"}
                """)
                .andExpect(jsonPath("$.options[?(@.mode == 'train')].hoursOneWay").value(everyItem(greaterThan(26.0))))
                .andExpect(jsonPath("$.options[?(@.mode == 'cab')].available").value(org.hamcrest.Matchers.contains(false)))
                .andExpect(jsonPath("$.options[?(@.mode == 'bus')].available").value(org.hamcrest.Matchers.contains(false)));
        postJson("/api/plans", """
                {"city":"guwahati","destination":"agartala","people":2,"days":10,"tier":"standard"}
                """)
                .andExpect(jsonPath("$.options[?(@.mode == 'train')].hoursOneWay").value(everyItem(lessThanOrEqualTo(15.0))));
        postJson("/api/plans", """
                {"city":"mumbai","destination":"dwarka","people":2,"days":7,"tier":"standard"}
                """)
                .andExpect(jsonPath("$.options[?(@.mode == 'train')].hoursOneWay").value(everyItem(greaterThan(17.0))));
    }

    @Test
    void delhiIsAPlaceToGoButNotFromDelhi() throws Exception {
        mvc.perform(get("/api/catalog")).andExpect(jsonPath("$.destinations[?(@.key == 'delhi')].modes[*]").value(org.hamcrest.Matchers.empty()));
        postJson("/api/plans", """
                {"zone":"south","destination":"delhi","people":2,"days":3,"tier":"standard"}
                """)
                .andExpect(jsonPath("$.selected").isEmpty())
                .andExpect(jsonPath("$.note").value("You're already in Delhi. Pick another place to go."));
        postJson("/api/plans", """
                {"city":"mumbai","destination":"delhi","people":2,"days":4,"tier":"standard","mode":"flight"}
                """)
                .andExpect(jsonPath("$.selected").value("flight"))
                .andExpect(jsonPath("$.toCode").value("DEL"));
    }

    /** Kedarnath's temple is shut from November to April. */
    @Test
    void saysWhenAPlaceIsClosed() throws Exception {
        for (int month : new int[]{1, 6}) {
            LocalDate start = TripDay.today().plusDays(1);
            while (start.getMonthValue() != month) {
                start = start.plusDays(1);
            }
            postJson("/api/plans", """
                    {"city":"dehradun","destination":"kedarnath","people":2,"days":5,"tier":"budget","startDate":"%s"}
                    """.formatted(start))
                    .andExpect(jsonPath("$.destination.closed").value(month == 1))
                    .andExpect(jsonPath("$.destination.notice").value(containsString("shut for the winter")));
            String list = postJson("/api/suggestions", """
                    {"city":"dehradun","people":2,"days":5,"tier":"budget","vibe":"spiritual","startDate":"%s"}
                    """.formatted(start)).andExpect(status().isOk()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
            if (month == 1) {
                assertThat(JsonPath.<List<String>>read(list, "$[*].key")).isNotEmpty().doesNotContain("kedarnath");
            }
        }
        postJson("/api/plans", """
                {"zone":"south","destination":"goa","people":2,"days":5,"tier":"standard"}
                """)
                .andExpect(jsonPath("$.destination.closed").value(false)).andExpect(jsonPath("$.destination.notice").isEmpty());
    }

    @Test
    void gpsNearACityStartsFromThatCity() throws Exception {
        // Bandra, Mumbai
        postJson("/api/plans", """
                {"lat":19.0596,"lng":72.8295,"destination":"goa","people":2,"days":5,"tier":"budget"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.from").value("Your current location (near Mumbai)"))
                .andExpect(jsonPath("$.startCity").value("mumbai"))
                .andExpect(jsonPath("$.fromLocation").value(true));
    }

    @Test
    void gpsInVadodaraStartsFromVadodaraNotAhmedabad() throws Exception {
        postJson("/api/plans", """
                {"lat":22.3072,"lng":73.1812,"destination":"goa","people":2,"days":5,"tier":"standard"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.from").value("Your current location (near Vadodara)"))
                .andExpect(jsonPath("$.startCity").value("vadodara"))
                .andExpect(jsonPath("$.options[0].lines[1].label").value("Train: Vadodara Junction → Madgaon"));
    }

    @Test
    void aSmallTownUsesTheStationsOfTheNearestCityAndItsOwnRoads() throws Exception {
        postJson("/api/plans", """
                {"lat":12.037,"lng":75.36,"town":"Taliparamba","destination":"goa","people":2,"days":5,"tier":"standard"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.from").value("Taliparamba"))
                .andExpect(jsonPath("$.startTown").value("Taliparamba"))
                .andExpect(jsonPath("$.startName").value("Kannur"))
                .andExpect(jsonPath("$.fromCode").value("CNN"))
                .andExpect(jsonPath("$.fromLocation").value(false))
                .andExpect(jsonPath("$.options[0].lines[1].label").value("Train: Kannur → Madgaon"))
                .andExpect(jsonPath("$.options[0].lines[0].detail").value(org.hamcrest.Matchers.endsWith("24 km each way")));
        // The traveller's own position: named after the nearest town, and never sent back.
        postJson("/api/plans", """
                {"lat":12.04,"lng":75.35,"near":"Taliparamba","destination":"goa","people":2,"days":5,"tier":"standard"}
                """)
                .andExpect(jsonPath("$.from").value("Your current location (near Taliparamba)"))
                .andExpect(jsonPath("$.startTown").doesNotExist())
                .andExpect(jsonPath("$.fromLocation").value(true))
                .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("12.04"))));
    }

    @Test
    void aTownFarFromItsStationPaysAndTakesTimeToGetThere() throws Exception {
        // Barkot, in the hills 75 km (in a straight line) from Dehradun
        postJson("/api/plans", """
                {"lat":30.81,"lng":78.206,"town":"Barkot","destination":"goa","people":2,"days":8,"tier":"budget","mode":"train"}
                """)
                .andExpect(jsonPath("$.startName").value("Dehradun"))
                .andExpect(jsonPath("$.options[0].lines[0].detail").value(org.hamcrest.Matchers.startsWith("Local bus or train · 2 × ")));
        // Shimla's own little railway goes nowhere far: its trains leave from Kalka.
        postJson("/api/plans", """
                {"city":"shimla","destination":"goa","people":2,"days":8,"tier":"standard","mode":"train"}
                """)
                .andExpect(jsonPath("$.options[0].lines[0].detail").value(org.hamcrest.Matchers.endsWith("88 km each way")));
    }

    @Test
    void hillTownsUseTheRealRoadNotTheStraightLine() throws Exception {
        // Tawang: 158 km from Guwahati on the map, about 400 km by road
        postJson("/api/plans", """
                {"lat":27.586,"lng":91.86,"town":"Tawang","destination":"goa","people":2,"days":12,"tier":"standard","mode":"train"}
                """)
                .andExpect(jsonPath("$.startName").value("Nagaon"))
                .andExpect(jsonPath("$.options[0].lines[0].detail").value(org.hamcrest.Matchers.endsWith("391 km each way")));
        // Mandvi looks closest to Okha, but the sea is in between.
        postJson("/api/plans", """
                {"lat":22.835,"lng":69.355,"town":"Mandvi","destination":"kutch","people":2,"days":4,"tier":"standard"}
                """)
                .andExpect(jsonPath("$.startName").value("Bhuj"));
    }

    @Test
    void placesWithoutARailwayFlyOut() throws Exception {
        postJson("/api/plans", """
                {"city":"leh","destination":"goa","people":2,"days":6,"tier":"standard"}
                """)
                .andExpect(jsonPath("$.selected").value("flight"))
                .andExpect(jsonPath("$.options[0].reason").value("There are no trains from Leh"));
        postJson("/api/plans", """
                {"city":"portblair","destination":"andaman","people":2,"days":6,"tier":"standard"}
                """)
                .andExpect(jsonPath("$.note").value("You're already in Andaman Islands. Pick another place to go."));
    }

    @Test
    void everyCityCanReachMostPlaces() throws Exception {
        for (String city : new String[] {"kannur", "bhuj", "agartala", "jammu", "leh", "portblair"}) {
            postJson("/api/suggestions", """
                    {"city":"%s","people":2,"days":8,"tier":"standard"}
                    """.formatted(city))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$", hasSize(greaterThan(3))));
        }
    }

    @Test
    void aTripThatIsTooShortSaysHowManyDaysItNeeds() throws Exception {
        postJson("/api/plans", """
                {"city":"vadodara","destination":"mussoorie","people":4,"days":2,"tier":"standard","mode":"any"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.selected").value("flight"))
                .andExpect(jsonPath("$.options[0].reason").value("~26h each way: needs at least 3 days"));
        postJson("/api/plans", """
                {"city":"vadodara","destination":"mussoorie","people":4,"days":4,"tier":"standard","mode":"any"}
                """)
                .andExpect(jsonPath("$.selected").value("train"))
                .andExpect(jsonPath("$.options[0].nights").value(1));
    }

    @Test
    void aRushedTripIsStillPlannedWithOneDayThereAndNoHotel() throws Exception {
        // Kasol is ~11h by road and ~14h by bus from Delhi, with no flight or train
        postJson("/api/plans", """
                {"zone":"south","destination":"kasol","people":4,"days":3,"tier":"standard","mode":"bus"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.selected").value("bus"))
                .andExpect(jsonPath("$.note").doesNotExist())
                .andExpect(jsonPath("$.options[1].rushed").value(true))
                .andExpect(jsonPath("$.options[1].easierDays").value(4))
                .andExpect(jsonPath("$.options[1].easierNights").value(1))
                .andExpect(jsonPath("$.options[1].nights").value(0))
                .andExpect(jsonPath("$.options[1].lines[?(@.group == 'Stay')]", hasSize(0)))
                .andExpect(jsonPath("$.options[1].lines[?(@.group == 'Food')]", hasSize(1)))
                .andExpect(jsonPath("$.options[1].itinerary", hasSize(3)))
                .andExpect(jsonPath("$.options[1].itinerary[0].type").value("travel"))
                .andExpect(jsonPath("$.options[1].itinerary[1].type").value("sight"))
                .andExpect(jsonPath("$.options[1].itinerary[2].title").value("Back home"));
    }

    @Test
    void twoRushedDaysTravelByDayAndSleepThere() throws Exception {
        postJson("/api/plans", """
                {"zone":"south","destination":"kasol","people":4,"days":2,"tier":"standard","mode":"any"}
                """)
                .andExpect(jsonPath("$.selected").value("cab"))
                .andExpect(jsonPath("$.options[1].available").value(false)) // 28 of the 41 hours on a bus
                .andExpect(jsonPath("$.options[3].rushed").value(true))
                .andExpect(jsonPath("$.options[3].nights").value(1))
                .andExpect(jsonPath("$.options[3].itinerary", hasSize(2)));
    }

    @Test
    void aDayMoreThanARushedTripKeepsItsSightseeing() throws Exception {
        // One hotel night after a night bus: the sights go on the day they arrive
        postJson("/api/plans", """
                {"zone":"south","destination":"kasol","people":4,"days":4,"tier":"standard","mode":"bus",
                 "extras":[{"name":"Tosh village","feePerPerson":100,"slot":0}]}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.options[1].nights").value(1))
                .andExpect(jsonPath("$.options[1].itinerary", hasSize(4)))
                .andExpect(jsonPath("$.options[1].itinerary[1].type").value("sight"))
                .andExpect(jsonPath("$.options[1].itinerary[1].items", hasItem("Tosh village")))
                .andExpect(jsonPath("$.options[1].itinerary[2].title").value("Last morning & depart"))
                .andExpect(jsonPath("$.options[1].itinerary[3].title").value("Back home"));
        // About 29 hours by train: they get there too late in the day for it
        postJson("/api/plans", """
                {"zone":"south","destination":"goa","people":4,"days":4,"tier":"standard","mode":"train"}
                """)
                .andExpect(jsonPath("$.options[0].itinerary[1].title").value("Arrive in Goa"));
    }

    @Test
    void twoDaysAreTightWhenHalfOfThemIsTravelling() throws Exception {
        postJson("/api/plans", """
                {"zone":"south","destination":"jaipur","people":4,"days":2,"tier":"standard","mode":"cab"}
                """)
                .andExpect(jsonPath("$.options[3].rushed").value(false))
                .andExpect(jsonPath("$.options[3].easierDays").value(3))
                .andExpect(jsonPath("$.options[3].easierNights").value(2));
        postJson("/api/plans", """
                {"zone":"south","destination":"agra","people":4,"days":2,"tier":"standard","mode":"cab"}
                """)
                .andExpect(jsonPath("$.options[3].easierDays").value(0));
    }

    @Test
    void aRushedWayIsNeverPickedOverAnEasyOne() throws Exception {
        // The overnight train is cheaper for 3 days, but only because it has no hotel
        postJson("/api/plans", """
                {"city":"mumbai","destination":"goa","people":4,"days":3,"tier":"standard","mode":"any"}
                """)
                .andExpect(jsonPath("$.selected").value("flight"))
                .andExpect(jsonPath("$.cheapest").value("flight"))
                .andExpect(jsonPath("$.options[0].available").value(true))
                .andExpect(jsonPath("$.options[0].rushed").value(true))
                .andExpect(jsonPath("$.options[2].rushed").value(false))
                .andExpect(jsonPath("$.options[2].easierDays").value(4)) // Goa itself wants 4 days
                .andExpect(jsonPath("$.options[2].easierNights").value(3));
        postJson("/api/plans", """
                {"city":"mumbai","destination":"goa","people":4,"days":5,"tier":"standard","mode":"any"}
                """)
                .andExpect(jsonPath("$.options[0].rushed").value(false))
                .andExpect(jsonPath("$.options[0].easierDays").value(0))
                .andExpect(jsonPath("$.options[0].easierNights").value(0));
    }

    @Test
    void aLongWayComesLastWhenItLeavesFewerDaysThereThanNightsOnTheWay() throws Exception {
        // About 46 hours by train, so two nights each way: 7 days leave two hotel nights in Mussoorie
        postJson("/api/plans", """
                {"city":"bengaluru","destination":"mussoorie","people":4,"days":7,"tier":"standard","mode":"any"}
                """)
                .andExpect(jsonPath("$.selected").value("flight"))
                .andExpect(jsonPath("$.options[0].available").value(true))
                .andExpect(jsonPath("$.options[0].nights").value(2))
                .andExpect(jsonPath("$.options[0].rushed").value(true))
                .andExpect(jsonPath("$.options[0].easierDays").value(9)) // as much time there as on the train
                .andExpect(jsonPath("$.options[0].easierNights").value(4))
                .andExpect(jsonPath("$.options[2].rushed").value(false));
        postJson("/api/plans", """
                {"city":"bengaluru","destination":"mussoorie","people":4,"days":7,"tier":"standard","mode":"train"}
                """)
                .andExpect(jsonPath("$.selected").value("train"));
        postJson("/api/plans", """
                {"city":"bengaluru","destination":"mussoorie","people":4,"days":9,"tier":"standard","mode":"any"}
                """)
                .andExpect(jsonPath("$.selected").value("train"))
                .andExpect(jsonPath("$.options[0].rushed").value(false))
                .andExpect(jsonPath("$.options[0].easierDays").value(0));
    }

    @Test
    void aLongTrainStaysFirstButSaysSoWhenItTakesMoreTimeThanThePlace() throws Exception {
        // About 29 hours each way: 58 of the 113 hours
        postJson("/api/plans", """
                {"zone":"south","destination":"goa","people":4,"days":5,"tier":"standard","mode":"train"}
                """)
                .andExpect(jsonPath("$.options[0].rushed").value(false))
                .andExpect(jsonPath("$.options[0].easierDays").value(6))
                .andExpect(jsonPath("$.options[0].easierNights").value(3));
    }

    @Test
    void aRushedTripWorksWithDatesChildrenAndTheirOwnPlaces() throws Exception {
        postJson("/api/plans", """
                {"zone":"south","destination":"kasol","people":4,"children":1,"infants":1,"days":3,"tier":"budget","mode":"bus",
                 "startDate":"%s","extras":[{"name":"Riverside camp","feePerPerson":200,"slot":0}]}
                """.formatted(java.time.LocalDate.now().plusDays(30)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.selected").value("bus"))
                .andExpect(jsonPath("$.options[1].priceChanges[?(@.what == 'Hotel')]", hasSize(0)))
                .andExpect(jsonPath("$.options[1].itinerary[1].items", org.hamcrest.Matchers.hasItem("Riverside camp")));
    }

    @Test
    void veryLongJourneysTakeTwoNightsEachWay() throws Exception {
        // ~58 hours each way: 4 days wouldn't even cover the travelling
        postJson("/api/plans", """
                {"city":"thiruvananthapuram","destination":"mussoorie","people":4,"days":5,"tier":"standard","mode":"any"}
                """)
                .andExpect(jsonPath("$.options[0].reason").value("~58h each way: needs at least 6 days"));
        postJson("/api/plans", """
                {"city":"thiruvananthapuram","destination":"mussoorie","people":4,"days":7,"tier":"standard","mode":"any"}
                """)
                .andExpect(jsonPath("$.options[0].nights").value(2))
                .andExpect(jsonPath("$.options[0].itinerary", hasSize(7)))
                .andExpect(jsonPath("$.options[0].itinerary[1].title").value("On the way to Mussoorie"))
                .andExpect(jsonPath("$.options[0].itinerary[3].type").value("sight"))
                .andExpect(jsonPath("$.options[0].itinerary[5].title").value("On the way home"));
    }

    @Test
    void noTrainWhenYouAreAlreadyThere() throws Exception {
        postJson("/api/plans", """
                {"city":"jaipur","destination":"jaipur","people":2,"days":3,"tier":"standard","mode":"train"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.options[0].available").value(false))
                .andExpect(jsonPath("$.options[0].reason").value("You're already in Jaipur"))
                .andExpect(jsonPath("$.note").value("You're already in Jaipur. Pick another place to go."));
    }

    @Test
    void theBoardingPassHasTheCodeOfTheAirportFlightsLandAt() throws Exception {
        // Manali: from Delhi there's a flight to Kullu, from elsewhere people land in Chandigarh.
        postJson("/api/plans", """
                {"zone":"central","destination":"manali","people":2,"days":5,"tier":"standard"}
                """)
                .andExpect(jsonPath("$.toCode").value("KUU"));
        postJson("/api/plans", """
                {"city":"mumbai","destination":"manali","people":2,"days":5,"tier":"standard"}
                """)
                .andExpect(jsonPath("$.toCode").value("IXC"));
        // nobody flies from Delhi to Agra
        postJson("/api/plans", """
                {"zone":"central","destination":"agra","people":2,"days":3,"tier":"standard"}
                """)
                .andExpect(jsonPath("$.toCode").doesNotExist());
    }

    @Test
    void delhiTrainFaresComeFromTheFareTable() throws Exception {
        postJson("/api/plans", """
                {"zone":"central","destination":"mussoorie","people":2,"days":3,"tier":"standard","mode":"train"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fromCode").value("DEL"))
                .andExpect(jsonPath("$.options[0].lines[1].detail").value(org.hamcrest.Matchers.containsString("315 km · fare = base")));
    }

    @Test
    void rejectsUnknownCities() throws Exception {
        postJson("/api/plans", """
                {"city":"atlantis","destination":"goa","people":2,"days":5,"tier":"standard"}
                """)
                .andExpect(status().isBadRequest());
    }

    @Test
    void needsAZoneOrALocation() throws Exception {
        postJson("/api/plans", """
                {"destination":"goa","people":2,"days":5,"tier":"standard"}
                """)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.start").value("Pick where you're starting from or share your location"));
    }

    @Test
    void rejectsImpossibleCoordinates() throws Exception {
        postJson("/api/plans", """
                {"lat":128.5,"lng":77.2,"destination":"goa","people":2,"days":5,"tier":"standard"}
                """)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.lat").exists());
    }

    @Test
    void suggestsFromAGpsLocationToo() throws Exception {
        postJson("/api/suggestions", """
                {"lat":28.6315,"lng":77.2167,"people":2,"days":3,"tier":"budget","vibe":"heritage"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].key", hasItems("agra", "jaipur")))
                .andExpect(jsonPath("$[*].key", not(hasItem("rishikesh"))));
    }

    /** Two months ahead on a Monday, so only the hotel's season can move the prices. */
    private static LocalDate aMonday() {
        return LocalDate.now(ZoneId.of("Asia/Kolkata")).plusDays(60).with(TemporalAdjusters.next(DayOfWeek.MONDAY));
    }

    @Test
    void withoutADateThePlanUsesUsualPrices() throws Exception {
        postJson("/api/plans", """
                {"zone":"central","destination":"goa","people":2,"days":5,"tier":"standard","mode":"flight"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.startDate").doesNotExist())
                .andExpect(jsonPath("$.options[?(@.mode == 'flight')].priceChanges[*]").isEmpty())
                // ₹6,000 a seat in the catalog × 2 people × both ways
                .andExpect(jsonPath("$.options[?(@.mode == 'flight')].lines[1].amount").value(org.hamcrest.Matchers.contains(24000)));
    }

    @Test
    void aDateExplainsWhatItDidToEachPrice() throws Exception {
        LocalDate start = aMonday();
        postJson("/api/plans", """
                {"zone":"central","destination":"goa","people":2,"days":5,"tier":"standard","mode":"flight","startDate":"%s"}
                """.formatted(start))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.startDate").value(start.toString()))
                .andExpect(jsonPath("$.endDate").value(start.plusDays(4).toString()))
                .andExpect(jsonPath("$.options[?(@.mode == 'flight')].priceChanges[*].what").value(
                        org.hamcrest.Matchers.contains("Flight there", "Flight back", "Hotel")))
                // Train fares are fixed
                .andExpect(jsonPath("$.options[?(@.mode == 'train')].priceChanges[0].percent").value(org.hamcrest.Matchers.contains(0)));
    }

    @Test
    void aFlightTomorrowCostsMoreThanTheUsualFare() throws Exception {
        postJson("/api/plans", """
                {"zone":"central","destination":"goa","people":2,"days":5,"tier":"standard","mode":"flight","startDate":"%s"}
                """.formatted(LocalDate.now(ZoneId.of("Asia/Kolkata")).plusDays(1)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.options[?(@.mode == 'flight')].lines[1].amount").value(org.hamcrest.Matchers.contains(greaterThan(24000))));
    }

    @Test
    void rejectsDatesThatCantBePlanned() throws Exception {
        for (LocalDate day : new LocalDate[]{LocalDate.now().minusDays(2), LocalDate.now().plusYears(1).plusDays(2)}) {
            postJson("/api/plans", """
                    {"zone":"central","destination":"goa","people":2,"days":5,"tier":"standard","startDate":"%s"}
                    """.formatted(day))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.errors.startDateInRange").value("Pick a start date between today and a year from now"));
        }
    }

    @Test
    void suggestionsTakeADateToo() throws Exception {
        postJson("/api/suggestions", """
                {"zone":"central","people":2,"days":4,"tier":"standard","vibe":"beach","startDate":"%s"}
                """.formatted(aMonday()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].perPerson").value(greaterThan(0)));
    }

    @Test
    void childrenPayTheirOwnFares() throws Exception {
        String body = postJson("/api/plans", """
                {"city":"bengaluru","destination":"goa","people":5,"children":1,"toddlers":1,"infants":1,"days":5,"tier":"budget"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.people").value(5))
                .andExpect(jsonPath("$.children").value(1))
                .andExpect(jsonPath("$.toddlers").value(1))
                .andExpect(jsonPath("$.infants").value(1))
                .andReturn().getResponse().getContentAsString(java.nio.charset.StandardCharsets.UTF_8);
        for (String mode : new String[]{"train", "bus", "flight", "cab"}) {
            java.util.List<java.util.Map<String, Object>> found = JsonPath.read(body, "$.options[?(@.mode == '" + mode + "' && @.available == true)]");
            if (found.isEmpty()) {
                continue;
            }
            java.util.Map<String, Object> o = found.getFirst();
            int adult = (int) o.get("perPerson");
            int child = (int) o.get("perChild");
            int toddler = (int) o.get("perToddler");
            int infant = (int) o.get("perInfant");
            assertThat(child).as(mode).isPositive().isLessThan(adult);
            assertThat(toddler).as(mode).isPositive().isLessThan(child);
            // only a flight charges them differently: a seat, or a lap
            assertThat(infant).as(mode).isPositive().isLessThanOrEqualTo(toddler);
            // the shares add up to the bill, give or take rounding
            assertThat(2 * adult + child + toddler + infant).as(mode).isCloseTo((int) o.get("total"), Offset.offset(10));
            assertThat((java.util.List<?>) o.get("childNotes")).as(mode).isNotEmpty();
        }
    }

    @Test
    void ordinaryBusesFollowTheStateOperatorsRule() throws Exception {
        // Bengaluru → Coorg: KSRTC's half fare on ordinary buses, 75% on its AC ones.
        postJson("/api/plans", """
                {"city":"bengaluru","destination":"coorg","people":3,"children":1,"days":4,"tier":"budget","mode":"bus"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.options[?(@.mode == 'bus')].childNotes[0].source").value(org.hamcrest.Matchers.contains("KSRTC")))
                .andExpect(jsonPath("$.options[?(@.mode == 'bus')].childNotes[0].text").value(
                        org.hamcrest.Matchers.contains(org.hamcrest.Matchers.containsString("This plan counts"))));
    }

    @Test
    void plansWithoutChildrenStayAsTheyWere() throws Exception {
        postJson("/api/plans", """
                {"zone":"south","destination":"mussoorie","people":3,"days":3,"tier":"standard"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.options[*].perChild").value(everyItem(org.hamcrest.Matchers.is(0))))
                .andExpect(jsonPath("$.options[*].childNotes[*]").isEmpty());
    }

    @Test
    void childrenCantTravelAlone() throws Exception {
        for (String path : new String[]{"/api/plans", "/api/suggestions"}) {
            postJson(path, """
                    {"zone":"central","destination":"goa","people":2,"children":1,"infants":1,"days":5,"tier":"standard"}
                    """)
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.errors.someoneOlder").value("At least one traveller has to be 12 or older"));
        }
    }
}
