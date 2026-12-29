package dev.vishal.triptally.polls.model;

import java.util.List;
import java.util.UUID;

/**
 * A question to friends: which of these trips?
 *
 * @param votes in the order they were given
 */
public record Poll(String id, PollTrips trips, List<Vote> votes) {

    /**
     * @param voter the account it was given with. For someone who isn't signed in, a number that only their phone knows:
     *              whoever has it can change the vote
     * @param name  their first name. Two friends can have the same one
     * @param place the destination they'd like
     */
    public record Vote(UUID voter, String name, String place) {
    }
}
