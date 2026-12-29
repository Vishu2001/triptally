package dev.vishal.triptally.polls.controller;

import java.util.List;
import java.util.Optional;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import dev.vishal.triptally.accounts.model.Account;
import dev.vishal.triptally.polls.dto.NewVote;
import dev.vishal.triptally.polls.dto.PollResponse;
import dev.vishal.triptally.polls.model.PollTrips;
import dev.vishal.triptally.polls.service.PollService;

/**
 * "Where should we go?": friends vote on a few trips. Whoever has the link can look and vote. Someone who's signed in
 * votes with their account, and finds their polls again on another device.
 * <pre>
 * POST /api/polls               ask friends about 2 to 5 trips
 * GET  /api/polls               the latest ones I started or voted in (signed in)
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
    public PollResponse ask(@Valid @RequestBody PollTrips trips, Optional<Account> by) {
        return polls.ask(trips, by.orElse(null));
    }

    @GetMapping
    public List<PollResponse> mine(Account account) {
        return polls.of(account);
    }

    @GetMapping("/{id}")
    public PollResponse find(@PathVariable String id, Optional<Account> by) {
        return polls.find(id, by.orElse(null));
    }

    @PostMapping("/{id}/votes")
    public PollResponse vote(@PathVariable String id, @Valid @RequestBody NewVote vote, Optional<Account> by) {
        return polls.vote(id, vote, by.orElse(null));
    }
}
