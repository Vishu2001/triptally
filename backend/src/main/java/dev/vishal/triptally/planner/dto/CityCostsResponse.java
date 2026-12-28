package dev.vishal.triptally.planner.dto;

import java.util.List;

/** DTO: what a trip to each place costs from one big city, as on the page of that place ({@link TripCostResponse}). */
public record CityCostsResponse(String city, String name, int people, List<Place> places) {

    public record Place(String destination, String name, int nights, TripCostResponse.Way land, TripCostResponse.Way flight) {
    }
}
