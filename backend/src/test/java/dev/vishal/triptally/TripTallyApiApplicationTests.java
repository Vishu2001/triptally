package dev.vishal.triptally;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class TripTallyApiApplicationTests {

	@Autowired
	MockMvc mvc;

	@Test
	void seedsTheDatabaseAndShowsWhenPricesWereChecked() throws Exception {
		mvc.perform(get("/api/catalog"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.pricesCheckedOn").value("2026-12-14"));
	}

	@Test
	void adminIsOffWithoutAToken() throws Exception {
		mvc.perform(get("/api/admin/catalog")).andExpect(status().isForbidden());
	}
}
