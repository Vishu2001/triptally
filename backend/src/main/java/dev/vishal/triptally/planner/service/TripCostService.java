package dev.vishal.triptally.planner.service;

import dev.vishal.triptally.planner.dto.CityCostsResponse;
import dev.vishal.triptally.planner.dto.TripCostResponse;

/** Service contract for the pages of the places. */
public interface TripCostService {

    /** What a trip to this place costs from each big city, and what's in the price. */
    TripCostResponse to(String destination);

    /** What a trip to each place costs from this big city. */
    CityCostsResponse from(String city);
}
