package dev.vishal.triptally.common;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Duration;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import dev.vishal.triptally.TestcontainersConfiguration;
import dev.vishal.triptally.admin.security.AdminTokenInterceptor;
import dev.vishal.triptally.common.limits.Counter;

/** One visitor can't flood the API or guess the admin token, and nobody else notices. */
@SpringBootTest(properties = {"app.admin.token=test-admin-token", "app.limits.requests-per-minute=20", "app.limits.places-per-hour=2", "app.limits.polls-per-hour=2",
        "app.limits.sign-ins-per-hour=2"})
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class LimitsTest {

    @Autowired
    MockMvc mvc;

    private ResultActions from(String address, MockHttpServletRequestBuilder request) throws Exception {
        return mvc.perform(request.with(r -> {
            r.setRemoteAddr(address);
            return r;
        }));
    }

    private ResultActions admin(String address, String token) throws Exception {
        return from(address, get("/api/admin/catalog/versions").header(HttpHeaders.AUTHORIZATION, "Bearer " + token));
    }

    @Test
    void stopsOneVisitorAndTellsTheBrowserWhy() throws Exception {
        for (int i = 0; i < 20; i++) {
            from("10.0.0.1", get("/api/catalog")).andExpect(status().isOk());
        }
        from("10.0.0.1", get("/api/catalog").header(HttpHeaders.ORIGIN, "http://localhost:3000"))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.detail").exists())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:3000"));
        from("10.0.0.2", get("/api/catalog")).andExpect(status().isOk());
    }

    @Test
    void askingForPlacesHasItsOwnLimit() throws Exception {
        for (int expected : new int[] {204, 204, 429}) {
            from("10.0.0.3", post("/api/place-requests").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Ooty\"}"))
                    .andExpect(status().is(expected));
        }
        from("10.0.0.3", get("/api/catalog")).andExpect(status().isOk());
    }

    @Test
    void soDoesAskingFriendsToVote() throws Exception {
        String trips = "{\"city\":\"mumbai\",\"people\":4,\"trips\":[{\"destination\":\"goa\",\"days\":4,\"tier\":\"budget\",\"mode\":\"train\"},"
                + "{\"destination\":\"jaipur\",\"days\":4,\"tier\":\"budget\",\"mode\":\"train\"}]}";
        for (int expected : new int[] {201, 201, 429}) {
            from("10.0.0.6", post("/api/polls").contentType(MediaType.APPLICATION_JSON).content(trips)).andExpect(status().is(expected));
        }
        // Looking at one and voting are something else
        from("10.0.0.6", get("/api/polls/abcdefghij")).andExpect(status().isNotFound());
        from("10.0.0.6", post("/api/polls/abcdefghij/votes").contentType(MediaType.APPLICATION_JSON)
                .content("{\"voter\":\"4d1c1a5e-0000-4000-8000-000000000000\",\"name\":\"Aman\",\"place\":\"goa\"}")).andExpect(status().isNotFound());
    }

    /** Without Google's settings nobody can sign in: 503. Trying still counts. */
    @Test
    void andSigningIn() throws Exception {
        String body = "{\"code\":\"4/abc\",\"verifier\":\"%s\",\"nonce\":\"%s\"}".formatted("v".repeat(43), "n".repeat(43));
        for (int expected : new int[] {503, 503, 429}) {
            from("10.0.0.7", post("/api/sign-in").header(HttpHeaders.ORIGIN, "http://localhost:3000").contentType(MediaType.APPLICATION_JSON).content(body))
                    .andExpect(status().is(expected));
        }
    }

    @Test
    void afterTenWrongTokensEvenTheRightOneHasToWait() throws Exception {
        for (int i = 0; i < 10; i++) {
            admin("10.0.0.4", "guess" + i).andExpect(status().isUnauthorized());
        }
        admin("10.0.0.4", "test-admin-token").andExpect(status().isTooManyRequests());
        admin("10.0.0.5", "test-admin-token").andExpect(status().isOk());
    }

    @Test
    void theServerCheckDoesntNeedTheDatabase() throws Exception {
        mvc.perform(get("/actuator/health/liveness")).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    void aShortTokenIsRefusedWhereALongOneIsRequired() {
        assertThatThrownBy(() -> new AdminTokenInterceptor("admin123", 32)).hasMessageContaining("ADMIN_TOKEN");
        new AdminTokenInterceptor("", 32); // admin switched off
    }

    @Test
    void countsStartAgain() throws Exception {
        Counter counter = new Counter(Duration.ofMillis(50));
        counter.add("a");
        assertThat(counter.add("a")).isEqualTo(2);
        Thread.sleep(60);
        assertThat(counter.add("a")).isEqualTo(1);
    }
}
