package dev.vishal.triptally.planner.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assumptions.assumeThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasItems;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import com.jayway.jsonpath.JsonPath;

import dev.vishal.triptally.TestcontainersConfiguration;
import dev.vishal.triptally.common.exception.UnknownOptionException;
import dev.vishal.triptally.planner.dto.LongWeekendRequest;
import dev.vishal.triptally.planner.dto.LongWeekendResponse;
import dev.vishal.triptally.planner.dto.TripDay;
import dev.vishal.triptally.planner.service.LongWeekendService;

/** Runs on today's date, so once the last long weekend in holidays.json has passed, the lists are empty. */
@SpringBootTest
@Import(TestcontainersConfiguration.class)
@AutoConfigureMockMvc
class LongWeekendControllerTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    LongWeekendService service;

    private ResultActions postJson(String path, String body) throws Exception {
        return mvc.perform(post(path).contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private ResultActions from(String start) throws Exception {
        return postJson("/api/long-weekends", "{%s,\"people\":4,\"tier\":\"standard\"}".formatted(start));
    }

    @Test
    void delhiGoesByIndiasList() throws Exception {
        from("\"zone\":\"central\"")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.from").value(containsString("Delhi")))
                .andExpect(jsonPath("$.list").value("India"))
                .andExpect(jsonPath("$.lists", hasItems("India", "Kerala", "West Bengal")))
                .andExpect(jsonPath("$.checkedOn").value(startsWith("20")));
    }

    @Test
    void aCityGoesByItsStates() throws Exception {
        from("\"city\":\"kochi\"").andExpect(status().isOk())
                .andExpect(jsonPath("$.from").value("Kochi")).andExpect(jsonPath("$.list").value("Kerala"));
        // Madhya Pradesh has no list of its own here
        from("\"city\":\"indore\"").andExpect(status().isOk()).andExpect(jsonPath("$.list").value("India"));
    }

    @Test
    void aTownGoesByItsStateToo() throws Exception {
        from("\"lat\":12.037,\"lng\":75.36,\"town\":\"Taliparamba\"").andExpect(status().isOk())
                .andExpect(jsonPath("$.from").value(containsString("Taliparamba"))).andExpect(jsonPath("$.list").value("Kerala"));
    }

    @Test
    void anOfficeCanFollowAnotherList() throws Exception {
        from("\"city\":\"bengaluru\",\"list\":\"India\"").andExpect(status().isOk()).andExpect(jsonPath("$.list").value("India"));
        from("\"city\":\"bengaluru\",\"list\":\"Narnia\"").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.list").value("Unknown list: Narnia"));
    }

    @Test
    void onlyWhatsStillToCome() throws Exception {
        String json = from("\"zone\":\"central\"").andReturn().getResponse().getContentAsString();
        List<String> days = JsonPath.read(json, "$..['weekends','breaks'][*].from");
        assertThat(days).allSatisfy(day -> assertThat(LocalDate.parse(day)).isAfterOrEqualTo(TripDay.today()));
        List<String> starts = JsonPath.read(json, "$..trips[*].start");
        assertThat(starts).allSatisfy(day -> assertThat(LocalDate.parse(day)).isAfterOrEqualTo(TripDay.today()));
    }

    /** The promise of the page: open a trip, and the plan has the price that was shown. */
    @Test
    void aTripCostsWhatItsPlanSays() throws Exception {
        String json = from("\"city\":\"mumbai\"").andReturn().getResponse().getContentAsString();
        List<Map<String, Object>> trips = JsonPath.read(json, "$.weekends[*].trips[*]");
        assumeThat(trips).isNotEmpty();
        for (Map<String, Object> trip : trips) {
            postJson("/api/plans", """
                    {"city":"mumbai","destination":"%s","people":4,"days":%s,"tier":"standard","mode":"%s","startDate":"%s"}
                    """.formatted(trip.get("destination"), trip.get("days"), trip.get("mode"), trip.get("start")))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.selected").value(trip.get("mode")))
                    .andExpect(jsonPath("$.options[?(@.mode == '%s')].perPerson".formatted(trip.get("mode"))).value(trip.get("perPerson")))
                    .andExpect(jsonPath("$.options[?(@.mode == '%s')].hoursOneWay".formatted(trip.get("mode"))).value(trip.get("hoursOneWay")));
        }
    }

    private static LongWeekendRequest city(String key) {
        return new LongWeekendRequest(null, key, null, null, null, null, 4, "standard", null);
    }

    @Test
    void keepsACitysAnswerButNeverSomeonesLocation() {
        LongWeekendRequest city = city("pune");
        assertThat(service.find(city)).isSameAs(service.find(city));
        LongWeekendRequest location = new LongWeekendRequest(null, null, 18.52, 73.86, null, null, 4, "standard", null);
        assertThat(service.find(location)).isEqualTo(service.find(location)).isNotSameAs(service.find(location));
    }

    @Test
    void whenManyAskAtOnceItsWorkedOutOnce() throws Exception {
        try (ExecutorService threads = Executors.newFixedThreadPool(8)) {
            List<Future<LongWeekendResponse>> all = threads.invokeAll(Collections.nCopies(8, () -> service.find(city("nagpur"))));
            LongWeekendResponse first = all.getFirst().get();
            for (Future<LongWeekendResponse> other : all) {
                assertThat(other.get()).isSameAs(first);
            }
        }
    }

    @Test
    void refusesAnUnknownCityEveryTime() {
        for (int i = 0; i < 2; i++) {
            assertThatThrownBy(() -> service.find(city("atlantis"))).isInstanceOf(UnknownOptionException.class);
        }
    }

    @Test
    void asksForAStartAndTheNumberOfPeople() throws Exception {
        postJson("/api/long-weekends", "{\"tier\":\"standard\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.start").value("Pick where you're starting from or share your location"))
                .andExpect(jsonPath("$.errors.people").value("How many people are going?"));
        from("\"city\":\"atlantis\"").andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.city").exists());
    }
}
