package dev.vishal.triptally.catalog.model;

import java.util.Arrays;
import java.util.Optional;

/** The ways to get from Delhi to a destination. {@link #key()} is the lowercase name used in JSON. */
public enum TravelMode {
    TRAIN("Train"),
    BUS("Bus"),
    FLIGHT("Flight"),
    CAB("Road trip (cab)");

    private final String label;

    TravelMode(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }

    public String key() {
        return name().toLowerCase();
    }

    public static Optional<TravelMode> fromKey(String key) {
        return Arrays.stream(values()).filter(m -> m.key().equalsIgnoreCase(key)).findFirst();
    }
}
