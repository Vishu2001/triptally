package dev.vishal.triptally.planner.service;

import java.util.List;

import dev.vishal.triptally.planner.dto.PlanRequest;
import dev.vishal.triptally.planner.dto.PlanResponse;
import dev.vishal.triptally.planner.dto.SuggestionRequest;
import dev.vishal.triptally.planner.dto.SuggestionResponse;

/** Service contract for planning trips. */
public interface PlannerService {

    /** Prices the trip by every travel mode and picks the one to show first. */
    PlanResponse plan(PlanRequest request);

    /** Several trips in one go: looking up fares for all of them takes about as long as for one. */
    List<PlanResponse> planAll(List<PlanRequest> requests);

    /** Ranks destinations for a vibe, number of days and budget (best first, at most 4). */
    List<SuggestionResponse> suggest(SuggestionRequest request);
}
