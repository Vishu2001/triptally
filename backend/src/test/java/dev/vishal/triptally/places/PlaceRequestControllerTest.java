package dev.vishal.triptally.places;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import dev.vishal.triptally.TestcontainersConfiguration;

@SpringBootTest(properties = "app.admin.token=test-admin-token")
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class PlaceRequestControllerTest {

    @Autowired
    MockMvc mvc;
    @Autowired
    JdbcClient jdbc;

    @BeforeEach
    void startEmpty() {
        jdbc.sql("delete from place_request").update();
    }

    private ResultActions ask(String name) throws Exception {
        return mvc.perform(post("/api/place-requests").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"" + name + "\"}"));
    }

    private ResultActions list() throws Exception {
        return mvc.perform(get("/api/admin/place-requests").header(HttpHeaders.AUTHORIZATION, "Bearer test-admin-token"));
    }

    @Test
    void countsTheSamePlaceOnceAndShowsTheMostWantedFirst() throws Exception {
        ask("Spiti Valley").andExpect(status().isNoContent());
        ask("Ooty").andExpect(status().isNoContent());
        ask("  ooty ").andExpect(status().isNoContent());
        ask("ऊटी").andExpect(status().isNoContent());
        list().andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[0].name").value("Ooty"))
                .andExpect(jsonPath("$[0].times").value(2));
    }

    @Test
    void refusesAnythingThatIsntAName() throws Exception {
        for (String bad : new String[] {"", " ", "x", "http://spam.example/buy", "<b>Ooty</b>", "call 98765", "a".repeat(61)}) {
            ask(bad).andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.name").exists());
        }
        list().andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void onlyTheOwnerSeesAndClearsTheList() throws Exception {
        ask("Ooty");
        mvc.perform(get("/api/admin/place-requests")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/admin/place-requests/done").header(HttpHeaders.AUTHORIZATION, "Bearer test-admin-token")
                .contentType(MediaType.APPLICATION_JSON).content("{\"key\":\"ooty\"}")).andExpect(jsonPath("$", hasSize(0)));
    }
}
