package dev.vishal.triptally.catalog.repository.impl;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;

/**
 * A new version of the app can bring more places to go. They're in catalog.json, but the live catalog is the one in the
 * database, where prices have changed since. This adds what's missing there, and leaves everything else as it is.
 *
 * @param document the saved catalog, with the new entries at the end of its lists
 * @param note     what was added, for the catalog's history
 */
record CatalogAdditions(String document, String note) {

    /** A list that can grow, and what tells its entries apart. */
    private record Growing(String list, String id) {
    }

    private static final List<Growing> LISTS = List.of(new Growing("hubs", "key"), new Growing("cities", "key"),
            new Growing("stations", "code"), new Growing("destinations", "key"));
    private static final JsonMapper JSON = JsonMapper.builder().build();

    /** Empty when the saved catalog has it all. */
    static Optional<CatalogAdditions> find(String saved, String file) {
        ObjectNode live = (ObjectNode) JSON.readTree(saved);
        JsonNode ours = JSON.readTree(file);
        List<String> added = new ArrayList<>();
        for (Growing growing : LISTS) {
            ArrayNode entries = (ArrayNode) live.get(growing.list());
            Set<String> known = new HashSet<>();
            entries.forEach(entry -> known.add(entry.get(growing.id()).asString()));
            int before = entries.size();
            for (JsonNode entry : ours.get(growing.list())) {
                if (known.add(entry.get(growing.id()).asString())) {
                    entries.add(entry);
                }
            }
            if (entries.size() > before) {
                added.add(growing.list() + ": " + (entries.size() - before));
            }
        }
        return added.isEmpty() ? Optional.empty()
                : Optional.of(new CatalogAdditions(JSON.writeValueAsString(live), "New with this version of the app. " + String.join(", ", added)));
    }
}
