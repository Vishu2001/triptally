package dev.vishal.triptally.planner.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.vishal.triptally.planner.dto.PlanRequest;
import dev.vishal.triptally.planner.dto.PlanResponse;
import dev.vishal.triptally.planner.dto.SuggestionRequest;
import dev.vishal.triptally.planner.dto.SuggestionResponse;
import dev.vishal.triptally.planner.service.PlannerService;

/**
 * HTTP layer only: route, validation trigger (@Valid), delegate.
 * Errors are turned into JSON by common.exception.GlobalExceptionHandler.
 *
 * POST, not GET: the inputs are a small JSON body and the result is computed, not stored.
 */
@RestController
@RequestMapping("/api")
public class PlannerController {

    private final PlannerService plannerService;

    public PlannerController(PlannerService plannerService) {
        this.plannerService = plannerService;
    }

    @PostMapping("/plans")
    public PlanResponse plan(@Valid @RequestBody PlanRequest request) {
        return plannerService.plan(request);
    }

    @PostMapping("/suggestions")
    public List<SuggestionResponse> suggest(@Valid @RequestBody SuggestionRequest request) {
        return plannerService.suggest(request);
    }
}
