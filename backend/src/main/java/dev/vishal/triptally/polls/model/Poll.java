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
     * @param voter known only to the phone it was given on, which can change it with this
     * @param name  what they typed. Two friends can have the same one
     * @param place the destination they'd like
     */
    public record Vote(UUID voter, String name, String place) {
    }
}
