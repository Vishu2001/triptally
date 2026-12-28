package dev.vishal.triptally.polls.controller;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import dev.vishal.triptally.polls.dto.NewVote;
import dev.vishal.triptally.polls.dto.PollResponse;
import dev.vishal.triptally.polls.model.PollTrips;
import dev.vishal.triptally.polls.service.PollService;

/**
 * "Where should we go?": friends vote on a few trips. Nobody signs in: whoever has the link can look and vote.
 * <pre>
 * POST /api/polls               ask friends about 2 to 5 trips
 * GET  /api/polls/{id}          the trips with their prices, and the votes so far
 * POST /api/polls/{id}/votes    vote, change the vote, or take it back
 * </pre>
 */
@RestController
@RequestMapping("/api/polls")
public class PollController {

    private final PollService polls;

    public PollController(PollService polls) {
        this.polls = polls;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PollResponse ask(@Valid @RequestBody PollTrips trips) {
        return polls.ask(trips);
    }

    @GetMapping("/{id}")
    public PollResponse find(@PathVariable String id) {
        return polls.find(id);
    }

    @PostMapping("/{id}/votes")
    public PollResponse vote(@PathVariable String id, @Valid @RequestBody NewVote vote) {
        return polls.vote(id, vote);
    }
}
