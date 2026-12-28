package dev.vishal.triptally.polls.service;

import dev.vishal.triptally.polls.dto.NewVote;
import dev.vishal.triptally.polls.dto.PollResponse;
import dev.vishal.triptally.polls.model.PollTrips;

/** Service contract for votes on where to go. */
public interface PollService {

    PollResponse ask(PollTrips trips);

    PollResponse find(String id);

    /** The answer has this vote in it already. */
    PollResponse vote(String id, NewVote vote);
}
