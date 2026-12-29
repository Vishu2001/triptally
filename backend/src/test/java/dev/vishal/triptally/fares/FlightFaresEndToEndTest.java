package dev.vishal.triptally.fares;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assumptions.assumeThat;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import com.sun.net.httpserver.HttpServer;

import dev.vishal.triptally.TestcontainersConfiguration;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.Places;
import dev.vishal.triptally.catalog.model.Places.UsualFlight;
import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.fares.model.RouteFare;
import dev.vishal.triptally.fares.repository.RouteFareStore;
import dev.vishal.triptally.fares.service.DatedFares;
import dev.vishal.triptally.fares.service.FlightFareUpdater;
import dev.vishal.triptally.fares.service.RouteFareUpdater;
import dev.vishal.triptally.fares.service.UsualFlights;
import dev.vishal.triptally.planner.dto.PlanRequest;
import dev.vishal.triptally.planner.dto.PlanResponse;
import dev.vishal.triptally.planner.dto.TripCostResponse;
import dev.vishal.triptally.planner.dto.TripDay;
import dev.vishal.triptally.planner.model.Leg;
import dev.vishal.triptally.planner.service.PlannerService;
import dev.vishal.triptally.planner.service.TripCostService;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** From the fare source's HTTP answer to the price on a traveller's plan, with a stand-in for the source. */
@SpringBootTest(properties = {"app.admin.token=test-admin-token", "app.fares.token=test-fares-token",
        "app.fares.first-look=PT24H", "app.fares.not-before=00:00", "app.fares.routes-not-before=00:00", "app.fares.routes-pause=PT0S"})
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class FlightFaresEndToEndTest {

    /** What the stand-in answers: a flat fare for every day, in this currency. */
    private static volatile int fare;
    /** The cheapest ticket when stops are allowed: one stop, with this layover. */
    private static volatile int stopFare;
    private static volatile int layover;
    private static volatile String currency;
    private static volatile String lastToken;
    private static volatile String lastQuery;
    private static final AtomicInteger asked = new AtomicInteger();
    private static final HttpServer SOURCE = startSource();

    @Autowired
    MockMvc mvc;
    @Autowired
    JsonMapper json;
    @Autowired
    JdbcClient jdbc;
    @Autowired
    CatalogRepository catalog;
    @Autowired
    Places places;
    @Autowired
    FlightFareUpdater updater;
    @Autowired
    DatedFares datedFares;
    @Autowired
    RouteFareUpdater routeUpdater;
    @Autowired
    RouteFareStore routeFares;
    @Autowired
    UsualFlights usualFlights;
    @Autowired
    TripCostService tripCosts;
    @Autowired
    PlannerService planner;

    private static HttpServer startSource() {
        try {
            HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
            server.createContext("/aviasales/v3/grouped_prices", exchange -> {
                asked.incrementAndGet();
                lastToken = exchange.getRequestHeaders().getFirst("X-Access-Token");
                lastQuery = exchange.getRequestURI().getQuery();
                Map<String, String> q = Arrays.stream(exchange.getRequestURI().getQuery().split("&"))
                        .map(p -> p.split("=")).collect(Collectors.toMap(p -> p[0], p -> p[1]));
                YearMonth month = YearMonth.parse(q.get("departure_at"));
                boolean direct = q.get("direct").equals("true");
                String ticket = direct ? "{\"price\":%d,\"transfers\":0,\"duration\":160,\"duration_to\":160}".formatted(fare)
                        : "{\"price\":%d,\"transfers\":1,\"duration\":%d,\"duration_to\":190}".formatted(stopFare, 190 + layover);
                String days = IntStream.rangeClosed(1, month.lengthOfMonth())
                        .mapToObj(d -> "\"%s\":%s".formatted(month.atDay(d), ticket))
                        .collect(Collectors.joining(","));
                byte[] body = "{\"success\":true,\"currency\":\"%s\",\"data\":{%s}}".formatted(currency, days).getBytes(StandardCharsets.UTF_8);
                exchange.sendResponseHeaders(200, body.length);
                exchange.getResponseBody().write(body);
                exchange.close();
            });
            server.start();
            return server;
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    @DynamicPropertySource
    static void source(DynamicPropertyRegistry registry) {
        registry.add("app.fares.url", () -> "http://localhost:" + SOURCE.getAddress().getPort());
    }

    @AfterAll
    static void stop() {
        SOURCE.stop(0);
    }

    @BeforeEach
    void startClean() throws Exception {
        currency = "inr";
        ((Map<?, ?>) ReflectionTestUtils.getField(datedFares, "cache")).clear(); // fares are remembered for an hour
        jdbc.sql("delete from flight_fare_check").update();
        jdbc.sql("delete from route_fare").update();
        ((Map<?, ?>) ReflectionTestUtils.getField(routeUpdater, "known")).clear();
        ReflectionTestUtils.setField(usualFlights, "nightly", Map.of());
        mvc.perform(admin(post("/api/admin/catalog/versions/1/restore"))).andExpect(status().isOk());
    }

    private static MockHttpServletRequestBuilder admin(MockHttpServletRequestBuilder request) {
        return request.header(HttpHeaders.AUTHORIZATION, "Bearer test-admin-token");
    }

    private JsonNode body(MockHttpServletRequestBuilder request) throws Exception {
        return json.readTree(mvc.perform(request).andExpect(status().isOk()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8));
    }

    private JsonNode route(JsonNode view, String destination) {
        for (JsonNode r : view.get("routes")) {
            if (r.get("destination").asString().equals(destination)) {
                return r;
            }
        }
        throw new AssertionError("No " + destination + " in " + view);
    }

    private int goaFare(String tier) {
        return catalog.findDestination("goa").orElseThrow().route(TravelMode.FLIGHT).orElseThrow().fareFor(tier);
    }

    private JsonNode flight(String destination, String tier, LocalDate start) throws Exception {
        return flight(destination, tier, start, 4, false);
    }

    private JsonNode flight(String destination, String tier, LocalDate start, int days, boolean oneStop) throws Exception {
        JsonNode plan = body(post("/api/plans").contentType(MediaType.APPLICATION_JSON).content("""
                {"zone":"central","destination":"%s","people":2,"days":%d,"tier":"%s","mode":"flight","startDate":"%s","oneStop":%s}"""
                .formatted(destination, days, tier, start, oneStop)));
        for (JsonNode option : plan.get("options")) {
            if (option.get("mode").asString().equals("flight")) {
                return option;
            }
        }
        throw new AssertionError("No flight");
    }

    @Test
    void everyFlightRouteHasAnAirportCode() {
        assertThat(catalog.findDestinations().stream().filter(d -> d.route(TravelMode.FLIGHT).isPresent()).map(Destination::key))
                .allSatisfy(key -> assertThat(places.destinations().get(key).airportFromDelhi()).matches("[A-Z]{3}"));
    }

    @Test
    void suggestsFirstAndChangesPricesOnlyWhenApproved() throws Exception {
        fare = 6500;
        JsonNode goa = route(body(admin(post("/api/admin/fares/check"))), "goa");
        assertThat(lastToken).isEqualTo("test-fares-token");
        assertThat(lastQuery).contains("direct=true", "currency=inr").doesNotContain("test-fares-token");
        assertThat(goa.get("current").asInt()).isEqualTo(5000);
        assertThat(goa.get("status").asString()).isEqualTo("ACCEPTED");
        assertThat(goa.get("ready").asBoolean()).isTrue();
        assertThat(goaFare("budget")).isEqualTo(5000); // not live yet

        int found = goa.get("found").asInt();
        body(admin(post("/api/admin/fares/apply")));
        assertThat(goaFare("budget")).isEqualTo(found);
        // Business class keeps its distance: 4 × the cheapest seat, as before.
        assertThat(goaFare("premium")).isBetween(found * 4 - 100, found * 4 + 100);
        mvc.perform(admin(get("/api/admin/catalog/versions"))).andExpect(jsonPath("$[0].note", containsString("Flight fares")));
        mvc.perform(get("/api/catalog")).andExpect(jsonPath("$.pricesCheckedOn").value("2026-12-14"));
    }

    /** Forgets today's check, in the database and in the updater's memory. */
    private void startNewDay() {
        jdbc.sql("delete from flight_fare_run").update();
        ReflectionTestUtils.setField(updater, "doneOn", null);
    }

    @Test
    void checksOnceADayAndTellsVisitorsWhen() throws Exception {
        startNewDay();
        mvc.perform(get("/api/catalog")).andExpect(jsonPath("$.flightFaresCheckedOn").doesNotExist());

        currency = "rub"; // nothing usable: the day stays open for another try
        ReflectionTestUtils.invokeMethod(updater, "daily");
        currency = "inr";
        fare = 5100;
        ReflectionTestUtils.invokeMethod(updater, "daily");
        mvc.perform(get("/api/catalog")).andExpect(jsonPath("$.flightFaresCheckedOn").value(TripDay.today().toString()));

        fare = 5200; // the second look of the day does nothing
        ReflectionTestUtils.invokeMethod(updater, "daily");
        assertThat(jdbc.sql("select count(*) from flight_fare_run").query(Integer.class).single()).isEqualTo(1);
        JsonNode goa = route(body(admin(get("/api/admin/fares"))), "goa");
        assertThat(goa.get("found").asInt()).isLessThanOrEqualTo(5100);
    }

    @Test
    void automaticUpdatesGoLiveOnceADaySoAnUndoHolds() throws Exception {
        startNewDay();
        ReflectionTestUtils.setField(updater, "autoApply", true);
        try {
            fare = 6500;
            ReflectionTestUtils.invokeMethod(updater, "daily");
            assertThat(goaFare("budget")).isGreaterThan(5000);

            mvc.perform(admin(post("/api/admin/catalog/versions/1/restore"))).andExpect(status().isOk());
            ReflectionTestUtils.invokeMethod(updater, "daily");
            assertThat(goaFare("budget")).isEqualTo(5000);
        } finally {
            ReflectionTestUtils.setField(updater, "autoApply", false);
        }
    }

    @Test
    void aSpikeIsHeldAndCantBeApplied() throws Exception {
        fare = 25000;
        JsonNode goa = route(body(admin(post("/api/admin/fares/check"))), "goa");
        assertThat(goa.get("status").asString()).isEqualTo("HELD");
        body(admin(post("/api/admin/fares/apply")));
        assertThat(goaFare("budget")).isEqualTo(5000);
    }

    @Test
    void refusesFaresInAnotherCurrency() throws Exception {
        fare = 5500;
        currency = "rub";
        assertThat(body(admin(post("/api/admin/fares/check"))).get("routes")).isEmpty();
    }

    @Test
    void exactDatesUseTheFareSeenForThoseDays() throws Exception {
        fare = 7000;
        JsonNode flight = flight("goa", "budget", TripDay.today().plusDays(40));
        assertThat(flight.get("priceChanges").get(0).get("reason").asString()).isEqualTo("recent fares for this day");
        assertThat(flight.get("priceChanges").get(0).get("percent").asInt()).isEqualTo(40); // 7,000 against a usual 5,000
        assertThat(flight.get("lines").toString()).contains("₹7,000 going, ₹7,000 coming back");
    }

    @Test
    void exactDatesFallBackToTheRulesWhenTheFareCantBeTrusted() throws Exception {
        fare = 900; // under 40% of the usual: a mistake, not a bargain
        JsonNode flight = flight("udaipur", "budget", TripDay.today().plusDays(40));
        assertThat(flight.get("priceChanges").get(0).get("reason").asString()).isNotEqualTo("recent fares for this day");
    }

    @Test
    void aLongTripIsOfferedACheaperFlightWithAStopAndCanTakeIt() throws Exception {
        fare = 9000;
        stopFare = 7000;
        layover = 125;
        LocalDate start = TripDay.today().plusMonths(4).withDayOfMonth(5);
        JsonNode direct = flight("goa", "budget", start, 8, false);
        JsonNode offer = direct.get("oneStop");
        assertThat(offer.get("chosen").asBoolean()).isFalse();
        assertThat(offer.get("layovers")).hasSize(2);
        assertThat(offer.get("layovers").get(0).get("minutes").asInt()).isEqualTo(125);

        JsonNode taken = flight("goa", "budget", start, 8, true);
        assertThat(taken.get("oneStop").get("chosen").asBoolean()).isTrue();
        assertThat(taken.get("lines").toString()).contains("₹7,000 going, ₹7,000 coming back · 1 stop going, 2h 05m layover");
        // The promised saving is what the total really drops by, and the longer journey shows.
        assertThat(direct.get("perPerson").asInt() - taken.get("perPerson").asInt()).isEqualTo(offer.get("savingPerPerson").asInt());
        assertThat(taken.get("travelHours").asDouble()).isGreaterThan(direct.get("travelHours").asDouble());

        // Not on a short trip, and not in business class.
        assertThat(flight("goa", "budget", start, 3, true).get("oneStop").isNull()).isTrue();
        assertThat(flight("goa", "premium", start, 8, true).get("oneStop").isNull()).isTrue();
    }

    @Test
    void neverOffersALongLayover() throws Exception {
        fare = 9000;
        stopFare = 5000;
        layover = 600;
        JsonNode flight = flight("goa", "budget", TripDay.today().plusMonths(6).withDayOfMonth(5), 8, true);
        assertThat(flight.get("oneStop").isNull()).isTrue();
        assertThat(flight.get("lines").toString()).contains("₹9,000 going");
    }

    /** The list of long weekends looks fares up as a plan does. Otherwise a tap on a trip would show another price. */
    @Test
    void aFlightInTheListOfLongWeekendsCostsWhatItsPlanSays() throws Exception {
        fare = 7000;
        stopFare = 6000;
        layover = 90;
        int flights = 0;
        for (String start : List.of("\"zone\":\"central\"", "\"city\":\"mumbai\"", "\"lat\":12.037,\"lng\":75.36,\"town\":\"Taliparamba\"")) {
            JsonNode list = body(post("/api/long-weekends").contentType(MediaType.APPLICATION_JSON)
                    .content("{%s,\"people\":4,\"tier\":\"standard\"}".formatted(start)));
            for (JsonNode trip : list.findValues("trips").stream().flatMap(JsonNode::valueStream).filter(t -> t.get("mode").asString().equals("flight")).toList()) {
                JsonNode plan = body(post("/api/plans").contentType(MediaType.APPLICATION_JSON).content("""
                        {%s,"destination":"%s","people":4,"days":%d,"tier":"standard","mode":"flight","startDate":"%s"}"""
                        .formatted(start, trip.get("destination").asString(), trip.get("days").asInt(), trip.get("start").asString())));
                JsonNode flight = plan.get("options").valueStream().filter(o -> o.get("mode").asString().equals("flight")).findFirst().orElseThrow();
                assertThat(trip.get("perPerson").asInt()).as("%s from %s", trip, start).isEqualTo(flight.get("perPerson").asInt());
                assertThat(flight.get("priceChanges").get(0).get("reason").asString()).startsWith("recent fares for this day");
                flights++;
            }
        }
        assumeThat(flights).isPositive(); // none are left once the holidays in the list have passed
    }

    private void lookAtTheMainRoutes() {
        ReflectionTestUtils.invokeMethod(routeUpdater, "nightly");
    }

    private UsualFlight mumbaiGoa() {
        return usualFlights.find("BOM", "GOI");
    }

    @Test
    void looksUpTheMainRoutesOnceANight() {
        fare = 4400;
        lookAtTheMainRoutes();
        List<RouteFare> saved = routeFares.all();
        // Delhi's own fares are in the catalog. Some places share an airport.
        assertThat(saved).hasSizeGreaterThan(400).extracting(RouteFare::checkedOn).containsOnly(TripDay.today());
        assertThat(saved).noneMatch(f -> f.route().from().equals("DEL")).anyMatch(f -> f.route().equals(new Leg.Flight("CCU", "IXB")));
        // What's saved is what's used, so a restart changes nothing.
        assertThat(saved).allSatisfy(f -> assertThat(usualFlights.find(f.route().from(), f.route().to())).isEqualTo(f.usual()));
        assertThat(mumbaiGoa()).satisfies(f -> {
            assertThat(f.fare()).isBetween(3000, 4400);
            assertThat(f.estimated()).isFalse();
        });

        int before = asked.get();
        lookAtTheMainRoutes();
        assertThat(asked.get()).isEqualTo(before);
    }

    @Test
    void remembersWhereThereAreTooFewTickets() {
        fare = 0; // no tickets at all
        stopFare = 0;
        lookAtTheMainRoutes();
        assertThat(routeFares.all()).hasSizeGreaterThan(400).extracting(RouteFare::usual).containsOnlyNulls();
        assertThat(mumbaiGoa().fare()).isPositive(); // the saved fare
        int before = asked.get();
        lookAtTheMainRoutes();
        assertThat(asked.get()).isEqualTo(before);
    }

    @Test
    void givesUpOnASourceThatRefusesAndGoesOnLater() {
        currency = "rub";
        int before = asked.get();
        lookAtTheMainRoutes();
        assertThat(asked.get() - before).isEqualTo(10);
        assertThat(routeFares.all()).isEmpty();

        currency = "inr";
        fare = 4400;
        lookAtTheMainRoutes();
        assertThat(routeFares.all()).hasSizeGreaterThan(400);
    }

    @Test
    void theNextNightBringsNewFares() {
        fare = 4400;
        lookAtTheMainRoutes();
        int before = mumbaiGoa().fare();
        ((Map<Leg.Flight, RouteFare>) ReflectionTestUtils.getField(routeUpdater, "known"))
                .replaceAll((route, f) -> new RouteFare(route, f.usual(), f.checkedOn().minusDays(1)));
        fare = 8800;
        lookAtTheMainRoutes();
        assertThat(mumbaiGoa().fare()).isBetween(2 * before - 100, 2 * before + 100);
        assertThat(routeFares.all()).filteredOn(f -> f.route().equals(new Leg.Flight("BOM", "GOI"))).extracting(RouteFare::usual).containsExactly(mumbaiGoa());
    }

    /** With real tickets in the prices too, a tap on a price opens a plan that costs the same. */
    @Test
    void aFlightOnThePageOfAPlaceCostsWhatItsPlanSays() {
        fare = 5200;
        lookAtTheMainRoutes();
        ((Map<?, ?>) ReflectionTestUtils.getField(ReflectionTestUtils.getField(tripCosts, "toPlaces"), "answers")).clear();
        TripCostResponse page = tripCosts.to("darjeeling");
        assertThat(page.flightFaresCheckedOn()).isEqualTo(TripDay.today());
        int before = asked.get();
        assertThat(page.from()).filteredOn(from -> from.flight() != null).hasSize(16).allSatisfy(from -> {
            boolean delhi = from.city().equals("central");
            PlanResponse plan = planner.plan(new PlanRequest(delhi ? from.city() : null, delhi ? null : from.city(), null, null, null, null, "darjeeling",
                    page.people(), null, null, null, from.flight().days(), "standard", "flight", null, null, null, null));
            assertThat(plan.selected()).isEqualTo("flight");
            assertThat(plan.options()).filteredOn(option -> option.mode().equals("flight")).extracting(PlanResponse.TravelOptionDto::perPerson)
                    .containsExactly(from.flight().perPerson());
        });
        assertThat(asked.get()).isEqualTo(before); // and nobody waited for the source
    }

    @Test
    void faresNeedTheAdminToken() throws Exception {
        mvc.perform(get("/api/admin/fares")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/admin/fares/apply")).andExpect(status().isUnauthorized());
    }
}
