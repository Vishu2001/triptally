package dev.vishal.triptally.polls.service;

import java.util.List;

import dev.vishal.triptally.accounts.model.Account;
import dev.vishal.triptally.polls.dto.NewVote;
import dev.vishal.triptally.polls.dto.PollResponse;
import dev.vishal.triptally.polls.model.PollTrips;

/** Service contract for votes on where to go. Where it says "by", null is someone who isn't signed in. */
public interface PollService {

    PollResponse ask(PollTrips trips, Account by);

    PollResponse find(String id, Account by);

    /** The latest ones they started or voted in. */
    List<PollResponse> of(Account account);

    /** The answer has this vote in it already. */
    PollResponse vote(String id, NewVote vote, Account by);
}
