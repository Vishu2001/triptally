package dev.vishal.triptally.planner.controller;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.vishal.triptally.planner.dto.BudgetTripsRequest;
import dev.vishal.triptally.planner.dto.BudgetTripsResponse;
import dev.vishal.triptally.planner.service.BudgetTripsService;

/** POST like the planner's own, so a traveller's location is never part of an address that gets logged. */
@RestController
@RequestMapping("/api")
public class BudgetTripsController {

    private final BudgetTripsService budgetTrips;

    public BudgetTripsController(BudgetTripsService budgetTrips) {
        this.budgetTrips = budgetTrips;
    }

    @PostMapping("/budget-trips")
    public BudgetTripsResponse budgetTrips(@Valid @RequestBody BudgetTripsRequest request) {
        return budgetTrips.find(request);
    }
}
