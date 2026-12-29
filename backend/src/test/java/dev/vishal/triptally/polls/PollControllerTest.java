package dev.vishal.triptally.polls;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.matchesPattern;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.IntStream;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import com.jayway.jsonpath.JsonPath;

import dev.vishal.triptally.TestcontainersConfiguration;
import dev.vishal.triptally.planner.dto.PlanRequest;
import dev.vishal.triptally.planner.dto.PlanResponse;
import dev.vishal.triptally.planner.dto.PlanResponse.TravelOptionDto;
import dev.vishal.triptally.planner.dto.TripDay;
import dev.vishal.triptally.planner.service.PlannerService;
import dev.vishal.triptally.polls.dto.PollResponse;
import dev.vishal.triptally.polls.repository.PollStore;
import dev.vishal.triptally.polls.service.PollService;

@SpringBootTest(properties = {"app.limits.requests-per-minute=5000", "app.limits.polls-per-hour=5000"})
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class PollControllerTest {

    private static final String GOA = "{\"destination\":\"goa\",\"days\":4,\"tier\":\"standard\",\"mode\":\"train\"}";
    private static final String JAIPUR = "{\"destination\":\"jaipur\",\"days\":3,\"tier\":\"budget\",\"mode\":\"bus\"}";
    private static final String OOTY = "{\"destination\":\"ooty\",\"days\":5,\"tier\":\"standard\",\"mode\":\"flight\"}";
    private static final String MUMBAI = "\"city\":\"mumbai\",\"people\":4";

    @Autowired
    MockMvc mvc;
    @Autowired
    JdbcClient jdbc;
    @Autowired
    PollStore store;
    @Autowired
    PollService polls;
    @Autowired
    PlannerService planner;

    @BeforeEach
    void startEmpty() {
        jdbc.sql("delete from poll").update();
        store.deleteOld(); // forgets what's in memory
    }

    private static String body(String start, String... trips) {
        return "{%s,\"trips\":[%s]}".formatted(start, String.join(",", trips));
    }

    private ResultActions ask(String body) throws Exception {
        return mvc.perform(post("/api/polls").contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private String asked(String body) throws Exception {
        return JsonPath.read(ask(body).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString(), "$.id");
    }

    private ResultActions look(String id) throws Exception {
        return mvc.perform(get("/api/polls/" + id));
    }

    private ResultActions vote(String id, UUID voter, String name, String place) throws Exception {
        return mvc.perform(post("/api/polls/" + id + "/votes").contentType(MediaType.APPLICATION_JSON)
                .content("{\"voter\":\"%s\",\"name\":\"%s\",\"place\":%s}".formatted(voter, name, place == null ? null : "\"" + place + "\"")));
    }

    @Test
    void whoeverHasTheLinkSeesTheTrips() throws Exception {
        String id = asked(body(MUMBAI, GOA, JAIPUR, OOTY));
        assertThat(id).matches("[a-z2-9]{10}");
        look(id).andExpect(status().isOk())
                .andExpect(jsonPath("$.from").value("Mumbai")).andExpect(jsonPath("$.city").value("mumbai")).andExpect(jsonPath("$.people").value(4))
                .andExpect(jsonPath("$.trips[*].name").value(contains("Goa", "Jaipur", "Ooty")))
                .andExpect(jsonPath("$.trips[0].days").value(4)).andExpect(jsonPath("$.trips[0].mode").value("train"))
                .andExpect(jsonPath("$.votes", hasSize(0)));
        look("abcdefghij").andExpect(status().isNotFound()).andExpect(jsonPath("$.detail").value("This poll is over, or a part of its link is missing."));
        look("x'; drop table poll").andExpect(status().isNotFound());
    }

    /** The promise of the page, as everywhere: open a trip, and its plan has the price that was shown. */
    @Test
    void everyPriceIsWhatItsPlanSays() throws Exception {
        String date = TripDay.today().plusDays(40).toString();
        String withDate = OOTY.replace("}", ",\"startDate\":\"" + date + "\",\"oneStop\":true}");
        for (String start : List.of(MUMBAI, "\"zone\":\"noida\",\"people\":5,\"children\":2", "\"lat\":12.037,\"lng\":75.36,\"town\":\"Taliparamba\",\"people\":2")) {
            PollResponse poll = polls.find(asked(body(start, GOA, JAIPUR, withDate).replace("\"bus\"", "\"train\"")), null);
            assertThat(poll.trips()).hasSize(3).allSatisfy(trip -> {
                PlanResponse plan = planner.plan(new PlanRequest(poll.zone(), poll.city(), poll.lat(), poll.lng(), poll.town(), null, trip.destination(),
                        poll.people(), poll.children(), poll.toddlers(), poll.infants(), trip.days(), trip.tier(), trip.mode(), null, null, trip.startDate(), trip.oneStop()));
                TravelOptionDto shown = plan.options().stream().filter(option -> option.mode().equals(plan.selected())).findFirst().orElseThrow();
                assertThat(shown.mode()).isEqualTo(trip.mode());
                assertThat(shown.perPerson()).isEqualTo(trip.perPerson()).isPositive();
                assertThat(shown.nights()).isEqualTo(trip.nights());
                assertThat(shown.hoursOneWay()).isEqualTo(trip.hoursOneWay());
            });
            assertThat(poll.trips().getLast().startDate()).isEqualTo(date);
            assertThat(poll.trips().getLast().oneStop()).isTrue();
        }
    }

    @Test
    void eachPhoneHasOneVoteAndCanChangeIt() throws Exception {
        String id = asked(body(MUMBAI, GOA, JAIPUR));
        UUID aman = UUID.randomUUID(), riya = UUID.randomUUID(), other = UUID.randomUUID();
        vote(id, aman, "  Aman ", "goa").andExpect(status().isOk()).andExpect(jsonPath("$.votes", hasSize(1))).andExpect(jsonPath("$.votes[0].name").value("Aman"));
        vote(id, riya, "रिया", "jaipur");
        vote(id, other, "Aman", "jaipur"); // another friend with the same name
        look(id).andExpect(jsonPath("$.votes[*].name").value(contains("Aman", "रिया", "Aman")));
        vote(id, aman, "Aman K", "goa").andExpect(jsonPath("$.votes[*].name").value(contains("Aman K", "रिया", "Aman")));
        vote(id, aman, "Aman K", "jaipur").andExpect(jsonPath("$.votes[*].place").value(contains("jaipur", "jaipur", "jaipur")))
                .andExpect(jsonPath("$.votes[*].name").value(contains("रिया", "Aman", "Aman K")));
        vote(id, riya, "रिया", null).andExpect(jsonPath("$.votes[*].name").value(contains("Aman", "Aman K")));
        // Whoever knew a friend's number could change their vote, so nobody gets to see it
        look(id).andExpect(content().string(not(containsString(aman.toString()))));

        store.deleteOld(); // what's in memory is gone, as after a restart
        look(id).andExpect(jsonPath("$.votes[*].name").value(contains("Aman", "Aman K")));
    }

    @Test
    void countsEveryoneWhoVotesAtTheSameMoment() throws Exception {
        String id = asked(body(MUMBAI, GOA, JAIPUR));
        List<Integer> answers = IntStream.range(0, 30).parallel().mapToObj(i -> {
            try {
                return vote(id, UUID.randomUUID(), "Friend " + i, i % 3 == 0 ? "goa" : "jaipur").andReturn().getResponse().getStatus();
            } catch (Exception e) {
                throw new IllegalStateException(e);
            }
        }).toList();
        assertThat(answers).hasSize(30).containsOnly(200);
        look(id).andExpect(jsonPath("$.votes", hasSize(30))).andExpect(jsonPath("$.votes[?(@.place == 'goa')]", hasSize(10)));
        assertThat(jdbc.sql("select count(*) from poll_vote").query(Integer.class).single()).isEqualTo(30);
    }

    @Test
    void hasRoomForFiftyFriends() throws Exception {
        String id = asked(body(MUMBAI, GOA, JAIPUR));
        UUID first = UUID.randomUUID();
        vote(id, first, "First", "goa");
        for (int i = 1; i < 50; i++) {
            vote(id, UUID.randomUUID(), "Friend", "goa").andExpect(status().isOk());
        }
        vote(id, UUID.randomUUID(), "Late", "goa").andExpect(status().isTooManyRequests());
        vote(id, first, "First", "jaipur").andExpect(status().isOk());
        vote(id, first, "First", null).andExpect(status().isOk());
        vote(id, UUID.randomUUID(), "Late", "goa").andExpect(status().isOk());
    }

    @Test
    void takesOnlyAFirstNameAndOneOfThePlaces() throws Exception {
        String id = asked(body(MUMBAI, GOA, JAIPUR));
        for (String bad : List.of("", "  ", "http://spam.example", "<b>Aman</b>", "spam.com", "a".repeat(25))) {
            vote(id, UUID.randomUUID(), bad, "goa").andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.name").value("Type your first name, like Aman"));
        }
        for (String good : List.of("Aman", "Mary-Jane O’Neil", "அனில்", "ശ്രീ\u200Dയ", "K2")) {
            vote(id, UUID.randomUUID(), good, "goa").andExpect(status().isOk());
        }
        vote(id, UUID.randomUUID(), "Aman", "ooty").andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.place").exists());
        vote("abcdefghij", UUID.randomUUID(), "Aman", "goa").andExpect(status().isNotFound());
        mvc.perform(post("/api/polls/" + id + "/votes").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Aman\",\"place\":\"goa\"}")).andExpect(status().isBadRequest());
        look(id).andExpect(jsonPath("$.votes", hasSize(5)));
    }

    @Test
    void asksForTwoToFiveDifferentTripsThatWork() throws Exception {
        ask(body(MUMBAI, GOA)).andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.trips").value("Pick 2 to 5 places"));
        ask(body(MUMBAI, GOA, JAIPUR, OOTY, GOA, JAIPUR, OOTY)).andExpect(status().isBadRequest());
        ask(body(MUMBAI, GOA, GOA)).andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.eachPlaceOnce").exists());
        ask(body(MUMBAI, GOA, "null")).andExpect(status().isBadRequest());
        ask(body(MUMBAI, GOA, JAIPUR.replace("jaipur", "atlantis"))).andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.destination").exists());
        ask(body(MUMBAI, GOA, JAIPUR.replace("bus", "rocket"))).andExpect(status().isBadRequest());
        ask(body("\"city\":\"atlantis\",\"people\":4", GOA, JAIPUR)).andExpect(status().isBadRequest());
        ask(body("\"people\":4", GOA, JAIPUR)).andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.start").exists());
        ask(body("\"city\":\"mumbai\",\"people\":2,\"children\":2", GOA, JAIPUR)).andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.someoneOlder").exists());
        ask(body(MUMBAI, GOA, JAIPUR.replace("}", ",\"startDate\":\"2020-01-01\"}"))).andExpect(status().isBadRequest());
        ask(body("\"city\":\"jaipur\",\"people\":4", GOA, JAIPUR)).andExpect(status().isBadRequest()) // they're there already
                .andExpect(jsonPath("$.detail", matchesPattern("Jaipur: .+ Pick another place to go\\.")));
        assertThat(jdbc.sql("select count(*) from poll").query(Integer.class).single()).isZero();
    }

    /** A point on the map is where someone is: it's only taken as the middle of a town they picked. */
    @Test
    void neverSavesSomeonesLocation() throws Exception {
        ask(body("\"lat\":18.52,\"lng\":73.86,\"people\":4", GOA, JAIPUR)).andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.start").exists());
        ask(body("\"lat\":18.52,\"lng\":73.86,\"town\":\"spam.com/?x=1\",\"people\":4", GOA, JAIPUR)).andExpect(status().isBadRequest());
        ask(body("\"lat\":18.52,\"lng\":73.86,\"town\":\"Taliparamba\",\"people\":4", GOA, JAIPUR)).andExpect(status().isCreated());
    }

    @Test
    void hasUsualPricesOnceTheDateHasPassed() throws Exception {
        String id = asked(body(MUMBAI, GOA, JAIPUR.replace("}", ",\"startDate\":\"" + LocalDate.now(TripDay.INDIA).plusDays(3) + "\"}")));
        look(id).andExpect(jsonPath("$.trips[1].startDate").exists());
        jdbc.sql("update poll set trips = jsonb_set(trips, '{trips,1,startDate}', '\"2020-01-01\"')").update();
        store.deleteOld();
        look(id).andExpect(status().isOk()).andExpect(jsonPath("$.trips[1].startDate").isEmpty()).andExpect(jsonPath("$.trips[1].perPerson").isNumber());
    }

    @Test
    void isDeletedAfterNinetyDays() throws Exception {
        String old = asked(body(MUMBAI, GOA, JAIPUR)), fresh = asked(body(MUMBAI, GOA, OOTY));
        vote(old, UUID.randomUUID(), "Aman", "goa");
        vote(fresh, UUID.randomUUID(), "Aman", "goa");
        jdbc.sql("update poll set created_at = now() - interval '91 days' where id = :id").param("id", old).update();
        jdbc.sql("update poll set created_at = now() - interval '89 days' where id = :id").param("id", fresh).update();
        assertThat(store.deleteOld()).isEqualTo(1);
        look(old).andExpect(status().isNotFound());
        look(fresh).andExpect(status().isOk()).andExpect(jsonPath("$.votes", hasSize(1)));
        assertThat(jdbc.sql("select count(*) from poll_vote").query(Integer.class).single()).isEqualTo(1);
    }

    @Test
    void nobodyCanFillTheDatabaseInADay() throws Exception {
        jdbc.sql("insert into poll (id, trips) select 'bot' || i, '{}' from generate_series(1, 500) i").update();
        ask(body(MUMBAI, GOA, JAIPUR)).andExpect(status().isTooManyRequests()).andExpect(jsonPath("$.detail", containsString("tomorrow")));
        jdbc.sql("update poll set created_at = now() - interval '25 hours'").update();
        ask(body(MUMBAI, GOA, JAIPUR)).andExpect(status().isCreated());
    }
}
