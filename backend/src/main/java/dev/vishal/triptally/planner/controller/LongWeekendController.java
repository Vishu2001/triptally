package dev.vishal.triptally.planner.controller;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.vishal.triptally.planner.dto.LongWeekendRequest;
import dev.vishal.triptally.planner.dto.LongWeekendResponse;
import dev.vishal.triptally.planner.service.LongWeekendService;

/** POST like the planner's own, so a traveller's location is never part of an address that gets logged. */
@RestController
@RequestMapping("/api")
public class LongWeekendController {

    private final LongWeekendService longWeekendService;

    public LongWeekendController(LongWeekendService longWeekendService) {
        this.longWeekendService = longWeekendService;
    }

    @PostMapping("/long-weekends")
    public LongWeekendResponse longWeekends(@Valid @RequestBody LongWeekendRequest request) {
        return longWeekendService.find(request);
    }
}
