package dev.vishal.triptally.catalog.repository;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;

import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;

import dev.vishal.triptally.catalog.InMemoryCatalogStore;
import dev.vishal.triptally.catalog.repository.impl.LiveCatalogRepository;
import dev.vishal.triptally.catalog.validation.CatalogReader;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;

/** A new version of the app with more places in catalog.json, started on a database that doesn't have them. */
class NewPlacesTest {

    private static final LocalDate CHECKED = LocalDate.of(2026, 12, 20);

    private final JsonMapper json = JsonMapper.builder().build();
    private final InMemoryCatalogStore store = new InMemoryCatalogStore();

    @Test
    void theyreAddedAndPricesInTheDatabaseStay() throws IOException {
        ObjectNode saved = file();
        ArrayNode places = (ArrayNode) saved.get("destinations");
        int all = places.size();
        ((ObjectNode) places.get(0)).put("foodMultiplier", 3.5); // changed on the admin page
        String missing = places.get(all - 1).get("key").asString();
        places.remove(all - 1);
        ((ArrayNode) saved.get("stations")).remove(saved.get("stations").size() - 1);
        store.save(json.writeValueAsString(saved), CHECKED, "Fares of 20 December");

        LiveCatalogRepository live = start();

        assertThat(live.version()).isEqualTo(2);
        assertThat(live.findDestinations()).hasSize(all);
        assertThat(live.findDestination(missing)).isPresent();
        assertThat(live.findDestinations().getFirst().foodMultiplier()).isEqualTo(3.5);
        assertThat(live.pricesCheckedOn()).isEqualTo(CHECKED);
        assertThat(store.versions(1).getFirst().note()).contains("stations: 1", "destinations: 1").doesNotContain("cities");
    }

    @Test
    void nothingIsSavedWhenTheDatabaseHasThemAll() throws IOException {
        store.save(json.writeValueAsString(file()), CHECKED, "Everything");
        assertThat(start().version()).isEqualTo(1);
        assertThat(store.latestVersion()).isEqualTo(1);
    }

    private ObjectNode file() throws IOException {
        return (ObjectNode) json.readTree(new ClassPathResource("catalog/catalog.json").getContentAsString(StandardCharsets.UTF_8));
    }

    private LiveCatalogRepository start() {
        return new LiveCatalogRepository(store, new CatalogReader(json), new ClassPathResource("catalog/catalog.json"), "2026-12-14");
    }
}
