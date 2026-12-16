package dev.vishal.triptally.places.model;

import java.time.Instant;

/** A place visitors asked for, and how many times. */
public record PlaceRequest(String key, String name, int times, Instant lastAsked) {
}
