package dev.vishal.triptally.planner.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import dev.vishal.triptally.planner.dto.CityCostsResponse;
import dev.vishal.triptally.planner.dto.TripCostResponse;
import dev.vishal.triptally.planner.service.TripCostService;

/** GET, unlike the planner: these are about places and big cities, never about where someone is. */
@RestController
@RequestMapping("/api/trip-costs")
public class TripCostController {

    private final TripCostService tripCosts;

    public TripCostController(TripCostService tripCosts) {
        this.tripCosts = tripCosts;
    }

    @GetMapping("/{destination}")
    public TripCostResponse to(@PathVariable String destination) {
        return tripCosts.to(destination);
    }

    @GetMapping
    public CityCostsResponse from(@RequestParam String city) {
        return tripCosts.from(city);
    }
}
