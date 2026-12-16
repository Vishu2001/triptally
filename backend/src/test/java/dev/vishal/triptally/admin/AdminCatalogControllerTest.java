package dev.vishal.triptally.admin;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import dev.vishal.triptally.TestcontainersConfiguration;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ObjectNode;

/** Editing prices through the admin API changes what plans cost, and every change is kept. */
@SpringBootTest(properties = "app.admin.token=test-admin-token")
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class AdminCatalogControllerTest {

    private static final String NAINITAL_PLAN = """
            {"zone":"central","destination":"nainital","people":2,"days":4,"tier":"standard","mode":"train"}""";

    @Autowired
    MockMvc mvc;

    @Autowired
    JsonMapper json;

    private static MockHttpServletRequestBuilder admin(MockHttpServletRequestBuilder request) {
        return request.header(HttpHeaders.AUTHORIZATION, "Bearer test-admin-token").contentType(MediaType.APPLICATION_JSON);
    }

    private JsonNode body(MockHttpServletRequestBuilder request) throws Exception {
        return json.readTree(mvc.perform(request).andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
    }

    private JsonNode stayLine() throws Exception {
        JsonNode plan = body(post("/api/plans").contentType(MediaType.APPLICATION_JSON).content(NAINITAL_PLAN));
        for (JsonNode option : plan.get("options")) {
            if (option.get("mode").asString().equals("train")) {
                for (JsonNode line : option.get("lines")) {
                    if (line.get("group").asString().equals("Stay")) {
                        return line;
                    }
                }
            }
        }
        throw new AssertionError("No stay line");
    }

    /** Each test starts from the first version's prices. */
    @AfterEach
    void backToTheFirstVersion() throws Exception {
        mvc.perform(admin(post("/api/admin/catalog/versions/1/restore"))).andExpect(status().isOk());
    }

    @Test
    void refusesAWrongToken() throws Exception {
        mvc.perform(get("/api/admin/catalog").header(HttpHeaders.AUTHORIZATION, "Bearer guess"))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/admin/catalog")).andExpect(status().isUnauthorized());
    }

    @Test
    void aSavedHotelPriceIsUsedByTheNextPlanAndShowsItsCheckedDate() throws Exception {
        int before = stayLine().get("amount").asInt();

        JsonNode live = body(admin(get("/api/admin/catalog")));
        ObjectNode catalog = (ObjectNode) live.get("catalog");
        for (JsonNode d : catalog.get("destinations")) {
            if (d.get("key").asString().equals("nainital")) {
                ((ObjectNode) d.get("hotelPerNight")).put("standard", 6000); // was 3000
            }
        }
        String save = json.writeValueAsString(json.createObjectNode()
                .put("checkedOn", "2026-12-14").put("note", "Nainital hotels up for the season").set("catalog", catalog));
        mvc.perform(admin(put("/api/admin/catalog")).content(save))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.note").value("Nainital hotels up for the season"));

        org.assertj.core.api.Assertions.assertThat(stayLine().get("amount").asInt()).isEqualTo(before * 2);
        mvc.perform(admin(get("/api/admin/catalog/versions")))
                .andExpect(jsonPath("$[*].note", hasItem("Nainital hotels up for the season")));
    }

    @Test
    void refusesPricesThatWouldBreakPlansAndKeepsTheLiveOnes() throws Exception {
        int before = stayLine().get("amount").asInt();
        JsonNode live = body(admin(get("/api/admin/catalog")));
        ObjectNode catalog = (ObjectNode) live.get("catalog");
        ((ObjectNode) catalog.get("destinations").get(0).get("hotelPerNight")).put("standard", -5);
        String save = json.writeValueAsString(json.createObjectNode()
                .put("checkedOn", "2026-12-14").put("note", "Typo").set("catalog", catalog));

        mvc.perform(admin(put("/api/admin/catalog")).content(save))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.problems", hasSize(1)));
        org.assertj.core.api.Assertions.assertThat(stayLine().get("amount").asInt()).isEqualTo(before);
    }

    @Test
    void refusesAFutureCheckedDate() throws Exception {
        JsonNode live = body(admin(get("/api/admin/catalog")));
        String save = json.writeValueAsString(json.createObjectNode()
                .put("checkedOn", "2999-01-01").put("note", "x").set("catalog", live.get("catalog")));
        mvc.perform(admin(put("/api/admin/catalog")).content(save))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.checkedOn").exists());
    }
}
