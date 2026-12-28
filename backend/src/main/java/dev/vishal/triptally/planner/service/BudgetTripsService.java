package dev.vishal.triptally.planner.service;

import dev.vishal.triptally.planner.dto.BudgetTripsRequest;
import dev.vishal.triptally.planner.dto.BudgetTripsResponse;

/** Service contract for the page that asks where a group can go for its money. */
public interface BudgetTripsService {

    BudgetTripsResponse find(BudgetTripsRequest request);
}
