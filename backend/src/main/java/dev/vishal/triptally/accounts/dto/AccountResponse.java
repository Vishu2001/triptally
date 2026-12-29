package dev.vishal.triptally.accounts.dto;

import java.util.List;

import dev.vishal.triptally.accounts.model.SavedTrip;

/** DTO: who's signed in, and the trips they planned on any device, the latest first. */
public record AccountResponse(String name, List<SavedTrip> trips) {
}
