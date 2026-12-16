package dev.vishal.triptally.catalog.model;

/** From where the train/bus/flight drops you to the hotel (e.g. Dehradun → Mussoorie). */
public record LastMile(String label, int km, double hours, int sharedFarePerPerson) {
}
