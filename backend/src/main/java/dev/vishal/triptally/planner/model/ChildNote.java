package dev.vishal.triptally.planner.model;

import dev.vishal.triptally.catalog.model.ChildFares;

/** One rule behind a child's price, in plain words; source and url are null when it's our own assumption. */
public record ChildNote(String text, String source, String url) {

    public static ChildNote of(String text) {
        return new ChildNote(text, null, null);
    }

    public static ChildNote of(String text, ChildFares.Source source) {
        return new ChildNote(text, source.name(), source.url());
    }
}
