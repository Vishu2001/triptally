package dev.vishal.triptally.accounts;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Arrays;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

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
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import com.jayway.jsonpath.JsonPath;
import com.sun.net.httpserver.HttpServer;

import dev.vishal.triptally.TestcontainersConfiguration;
import dev.vishal.triptally.accounts.repository.AccountStore;
import dev.vishal.triptally.polls.repository.PollStore;

/** From Google's answer to trips and votes that are there on another device, with a stand-in for Google. */
@SpringBootTest(properties = {"app.google.client-id=our-client", "app.google.client-secret=our-secret",
        "app.limits.requests-per-minute=5000", "app.limits.polls-per-hour=5000", "app.limits.sign-ins-per-hour=5000"})
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class AccountControllerTest {

    private static final String SITE = "http://localhost:3000";
    private static final String VERIFIER = "v".repeat(43);
    private static final String NONCE = "n".repeat(43);
    private static final String GOA = "{\"place\":\"goa\",\"link\":\"city=mumbai&destination=goa&people=4&days=5\",\"days\":5,\"mode\":\"train\",\"perPerson\":11776,\"shared\":false,\"at\":%d}";

    /** What the stand-in answers next: the ID token's middle part. */
    private static volatile String says;
    private static volatile int answersWith;
    private static volatile String asked;
    private static final HttpServer GOOGLE = startGoogle();

    @Autowired
    MockMvc mvc;
    @Autowired
    JdbcClient jdbc;
    @Autowired
    AccountStore accounts;
    @Autowired
    PollStore polls;

    private static HttpServer startGoogle() {
        try {
            HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
            server.createContext("/token", exchange -> {
                asked = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                String token = String.join(".", base64("{\"alg\":\"RS256\"}"), base64(says), "signature");
                byte[] answer = (answersWith == 200 ? "{\"access_token\":\"x\",\"id_token\":\"" + token + "\"}" : "{\"error\":\"invalid_grant\"}").getBytes(StandardCharsets.UTF_8);
                exchange.getResponseHeaders().add("Content-Type", "application/json");
                exchange.sendResponseHeaders(answersWith, answer.length);
                exchange.getResponseBody().write(answer);
                exchange.close();
            });
            server.start();
            return server;
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    @DynamicPropertySource
    static void google(DynamicPropertyRegistry properties) {
        properties.add("app.google.token-url", () -> "http://localhost:" + GOOGLE.getAddress().getPort() + "/token");
    }

    @AfterAll
    static void stopGoogle() {
        GOOGLE.stop(0);
    }

    @BeforeEach
    void startEmpty() {
        answersWith = 200;
        jdbc.sql("delete from account").update();
        jdbc.sql("delete from poll").update();
        accounts.deleteOldSignIns(); // these forget what's in memory
        polls.deleteOld();
    }

    private static String base64(String text) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(text.getBytes(StandardCharsets.UTF_8));
    }

    private static String person(String id, String name) {
        return "{\"iss\":\"https://accounts.google.com\",\"aud\":\"our-client\",\"sub\":\"%s\",\"given_name\":\"%s\",\"nonce\":\"%s\",\"exp\":%d}"
                .formatted(id, name, NONCE, Instant.now().getEpochSecond() + 3600);
    }

    private ResultActions send(MockHttpServletRequestBuilder request, String token, String body) throws Exception {
        if (token != null) {
            request.header(HttpHeaders.AUTHORIZATION, "Bearer " + token);
        }
        return mvc.perform(body == null ? request : request.contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private ResultActions tryToSignIn() throws Exception {
        return send(post("/api/sign-in").header(HttpHeaders.ORIGIN, SITE), null, "{\"code\":\"4/abc\",\"verifier\":\"%s\",\"nonce\":\"%s\"}".formatted(VERIFIER, NONCE));
    }

    private String signIn(String id, String name) throws Exception {
        return signIn(id, name, null, false);
    }

    /** The token of a device that's signed in now. */
    private String signIn(String id, String name, String email, boolean checked) throws Exception {
        says = email == null ? person(id, name) : person(id, name).replace("{", "{\"email\":\"%s\",\"email_verified\":%b,".formatted(email, checked));
        return JsonPath.read(tryToSignIn().andExpect(status().isOk()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8), "$.token");
    }

    private ResultActions me(String token) throws Exception {
        return send(get("/api/me"), token, null);
    }

    private ResultActions keep(String token, String... trips) throws Exception {
        return send(post("/api/me/trips"), token, "{\"trips\":[" + String.join(",", trips) + "]}");
    }

    private String poll(String token) throws Exception {
        return JsonPath.read(send(post("/api/polls"), token, """
                {"city":"mumbai","people":4,"trips":[{"destination":"goa","days":4,"tier":"standard","mode":"train"},{"destination":"jaipur","days":4,"tier":"budget","mode":"train"}]}""")
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString(), "$.id");
    }

    private ResultActions vote(String poll, String token, UUID phone, String name, String place) throws Exception {
        return send(post("/api/polls/" + poll + "/votes"), token, "{\"voter\":\"%s\",\"name\":\"%s\",\"place\":%s}".formatted(phone, name, place == null ? null : "\"" + place + "\""));
    }

    @Test
    void googleSaysWhoItIs() throws Exception {
        String token = signIn("1001", "Santosh");
        me(token).andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Santosh")).andExpect(jsonPath("$.trips", hasSize(0)));
        Map<String, String> question = Arrays.stream(asked.split("&")).map(pair -> pair.split("=", 2))
                .collect(Collectors.toMap(pair -> pair[0], pair -> URLDecoder.decode(pair[1], StandardCharsets.UTF_8)));
        assertThat(question).containsOnly(Map.entry("grant_type", "authorization_code"), Map.entry("client_id", "our-client"), Map.entry("client_secret", "our-secret"),
                Map.entry("code", "4/abc"), Map.entry("code_verifier", VERIFIER), Map.entry("redirect_uri", SITE + "/signed-in"));
        // A copy of the database signs nobody in
        assertThat(jdbc.sql("select token_hash from sign_in").query(String.class).single()).hasSize(64).isNotEqualTo(token);
    }

    @Test
    void onlyTheyThemselvesSeeTheirEmail() throws Exception {
        String before = signIn("1001", "Santosh"); // the website didn't ask Google for it yet
        me(before).andExpect(status().isOk()).andExpect(jsonPath("$.email").isEmpty());

        String token = signIn("1001", "Santosh", "santosh@example.com", true), poll = poll(token);
        me(token).andExpect(jsonPath("$.email").value("santosh@example.com"));
        me(before).andExpect(jsonPath("$.email").value("santosh@example.com")); // on their other devices too
        says = person("1001", "Santosh").replace("{", "{\"email\":\"new@example.com\",\"email_verified\":true,");
        tryToSignIn().andExpect(jsonPath("$.email").value("new@example.com"));
        // One that Google hasn't checked could be anybody's
        me(signIn("1001", "Santosh", "riya@example.com", false)).andExpect(jsonPath("$.email").value("new@example.com"));
        assertThat(jdbc.sql("select email from account").query(String.class).single()).isEqualTo("new@example.com");

        vote(poll, token, UUID.randomUUID(), "Santosh", "goa").andExpect(jsonPath("$.votes", hasSize(1))).andExpect(content().string(not(containsString("@"))));
        send(get("/api/polls/" + poll), null, null).andExpect(content().string(not(containsString("@"))));
    }

    @Test
    void takesOnlyAnAnswerForThisSignIn() throws Exception {
        String good = person("1001", "Santosh");
        for (String other : List.of(good.replace("our-client", "another-site"), good.replace(NONCE, "x".repeat(43)), good.replace("https://accounts.google.com", "https://evil.example"),
                good.replaceAll("\"exp\":\\d+", "\"exp\":1000"), good.replace("1001", ""), "{}")) {
            says = other;
            tryToSignIn().andExpect(status().isUnauthorized()).andExpect(jsonPath("$.detail").value("That didn't work. Please try again."));
        }
        says = "not json";
        tryToSignIn().andExpect(status().isBadGateway());
        says = good;
        answersWith = 400; // the code was used before
        tryToSignIn().andExpect(status().isUnauthorized());
        answersWith = 500;
        tryToSignIn().andExpect(status().isBadGateway()).andExpect(jsonPath("$.detail").value("Google didn't answer. Please try again."));
        send(post("/api/sign-in").header(HttpHeaders.ORIGIN, SITE), null, "{\"code\":\"\",\"verifier\":\"short\",\"nonce\":null}").andExpect(status().isBadRequest());
        send(post("/api/sign-in").header(HttpHeaders.ORIGIN, "https://evil.example"), null, "{}").andExpect(status().isForbidden());
        assertThat(jdbc.sql("select count(*) from account").query(Integer.class).single()).isZero();
    }

    @Test
    void onlyASignedInDeviceGetsIn() throws Exception {
        String token = signIn("1001", "Santosh");
        me(null).andExpect(status().isUnauthorized());
        for (String wrong : List.of("", "x", "x".repeat(43), token.substring(1), token + "x")) {
            me(wrong).andExpect(status().isUnauthorized()).andExpect(jsonPath("$.detail").value("Please sign in again."));
        }
        send(get("/api/polls"), null, null).andExpect(status().isUnauthorized());

        String other = signIn("1001", "Santosh");
        send(post("/api/sign-out"), token, null).andExpect(status().isNoContent());
        me(token).andExpect(status().isUnauthorized());
        me(other).andExpect(status().isOk());
        jdbc.sql("update sign_in set created_at = now() - interval '366 days'").update();
        assertThat(accounts.deleteOldSignIns()).isEqualTo(1);
        me(other).andExpect(status().isUnauthorized());
    }

    @Test
    void keepsTheTripsOfAllDevices() throws Exception {
        long now = System.currentTimeMillis();
        String phone = signIn("1001", "Santosh"), laptop = signIn("1001", "Santosh"), friend = signIn("1002", "Riya");
        keep(phone, GOA.formatted(now - 5000), GOA.replace("goa", "ooty").formatted(now - 9000)).andExpect(status().isOk())
                .andExpect(jsonPath("$.trips[*].place").value(contains("goa", "ooty")));
        // The last one to each place counts, wherever it was planned
        keep(laptop, GOA.replace("11776", "9500").formatted(now - 1000), GOA.replace("goa", "ooty").replace("11776", "1").formatted(now - 20000),
                GOA.replace("goa", "atlantis").formatted(now)) // a place we don't have
                .andExpect(jsonPath("$.trips[*].place").value(contains("goa", "ooty"))).andExpect(jsonPath("$.trips[*].perPerson").value(contains(9500, 11776)))
                .andExpect(jsonPath("$.trips[0].at").value(now - 1000)).andExpect(jsonPath("$.trips[0].link", containsString("city=mumbai&destination=goa")));
        me(friend).andExpect(jsonPath("$.trips", hasSize(0)));
        // A clock that's a year ahead doesn't keep a trip on top forever
        keep(laptop, GOA.replace("goa", "ooty").formatted(now + 31_536_000_000L));
        keep(phone, GOA.formatted(System.currentTimeMillis() + 50)).andExpect(jsonPath("$.trips[*].place").value(contains("goa", "ooty")));

        send(delete("/api/me/trips/goa"), phone, null).andExpect(status().isNoContent());
        me(laptop).andExpect(jsonPath("$.trips[*].place").value(contains("ooty")));
        for (String bad : List.of(GOA.replace("city=mumbai", "javascript:alert(1)"), GOA.replace("city=mumbai", "<b>"), GOA.replace("train", "rocket"), GOA.replace("\"days\":5", "\"days\":99"), "null")) {
            keep(phone, bad.contains("%d") ? bad.formatted(now) : bad).andExpect(status().isBadRequest());
        }
    }

    @Test
    void votesWithTheAccountOnEveryDevice() throws Exception {
        String poll = poll(null);
        UUID phone = UUID.randomUUID(), laptop = UUID.randomUUID();
        vote(poll, null, phone, "Santu", "goa").andExpect(jsonPath("$.votes", hasSize(1))).andExpect(jsonPath("$.mine").isEmpty());
        vote(poll, null, UUID.randomUUID(), "Riya", "goa");

        String signedIn = signIn("1001", "Santosh");
        // The vote this phone gave before goes, and the account's name counts
        vote(poll, signedIn, phone, "Someone else", "jaipur").andExpect(jsonPath("$.votes[*].name").value(contains("Riya", "Santosh"))).andExpect(jsonPath("$.mine").value("jaipur"));
        String onLaptop = signIn("1001", "Santosh");
        send(get("/api/polls/" + poll), onLaptop, null).andExpect(jsonPath("$.mine").value("jaipur"));
        send(get("/api/polls/" + poll), null, null).andExpect(jsonPath("$.mine").isEmpty());
        vote(poll, onLaptop, laptop, "Santosh", "goa").andExpect(jsonPath("$.votes[*].place").value(contains("goa", "goa"))).andExpect(jsonPath("$.mine").value("goa"));
        vote(poll, onLaptop, laptop, "Santosh", null).andExpect(jsonPath("$.votes[*].name").value(contains("Riya"))).andExpect(jsonPath("$.mine").isEmpty());
        send(get("/api/polls/" + poll), "x".repeat(43), null).andExpect(status().isUnauthorized());
    }

    @Test
    void takingAVoteBackTakesTheOneFromBeforeTheSignInToo() throws Exception {
        String poll = poll(null);
        UUID phone = UUID.randomUUID();
        vote(poll, null, phone, "Santu", "goa");
        vote(poll, signIn("1001", "Santosh"), phone, "Santosh", null).andExpect(status().isOk()).andExpect(jsonPath("$.votes", hasSize(0)));
    }

    @Test
    void findsTheirPollsAgain() throws Exception {
        String santosh = signIn("1001", "Santosh"), riya = signIn("1002", "Riya");
        String asked = poll(santosh), votedIn = poll(null), neither = poll(null);
        jdbc.sql("update poll set created_at = now() - interval '1 hour' where id = :id").param("id", asked).update();
        vote(votedIn, santosh, UUID.randomUUID(), "Santosh", "goa");
        send(get("/api/polls"), santosh, null).andExpect(status().isOk()).andExpect(jsonPath("$[*].id").value(contains(votedIn, asked))).andExpect(jsonPath("$[0].mine").value("goa"));
        send(get("/api/polls"), riya, null).andExpect(jsonPath("$", hasSize(0)));
        assertThat(neither).isNotEqualTo(votedIn);
    }

    @Test
    void deletesTheAccountWithEverythingInIt() throws Exception {
        String phone = signIn("1001", "Santosh"), laptop = signIn("1001", "Santosh"), poll = poll(phone);
        keep(phone, GOA.formatted(System.currentTimeMillis()));
        vote(poll, phone, UUID.randomUUID(), "Santosh", "goa");
        vote(poll, null, UUID.randomUUID(), "Riya", "goa");
        me(laptop).andExpect(status().isOk());

        send(delete("/api/me"), laptop, null).andExpect(status().isNoContent());
        me(phone).andExpect(status().isUnauthorized());
        me(laptop).andExpect(status().isUnauthorized());
        for (String table : List.of("account", "sign_in", "saved_trip")) {
            assertThat(jdbc.sql("select count(*) from " + table).query(Integer.class).single()).as(table).isZero();
        }
        // The poll was theirs, but their friends still need it
        send(get("/api/polls/" + poll), null, null).andExpect(status().isOk()).andExpect(jsonPath("$.votes[*].name").value(contains("Riya")));
        me(signIn("1001", "Santosh")).andExpect(jsonPath("$.trips", hasSize(0)));
    }

    /** The website is on another address than the API, so browsers ask first. */
    @Test
    void ourWebsiteMaySendTheToken() throws Exception {
        for (String method : List.of("GET", "POST", "DELETE")) {
            mvc.perform(options("/api/me").header(HttpHeaders.ORIGIN, SITE).header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, method)
                            .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "authorization, content-type"))
                    .andExpect(status().isOk()).andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, SITE));
        }
    }
}
