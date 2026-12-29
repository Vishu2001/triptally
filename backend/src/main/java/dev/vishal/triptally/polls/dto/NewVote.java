package dev.vishal.triptally.polls.dto;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

/**
 * DTO: the JSON body of POST /api/polls/{id}/votes.
 *
 * Signed in, the account's own number and name count, and a vote this phone gave before that goes.
 *
 * @param voter made up by the phone for this poll. The same one again changes its vote
 * @param name  a first name in any script (some need a joiner between two letters). No links or markup: friends read it
 * @param place the destination they'd like, or null to take the vote back
 */
public record NewVote(
        @NotNull(message = "Who's voting?")
        UUID voter,

        @NotNull(message = NAME_PLEASE)
        @Pattern(regexp = "\\s*[\\p{L}\\p{M}\\p{N}][\\p{L}\\p{M}\\p{N}\\u200C\\u200D '’-]{0,23}\\s*", message = NAME_PLEASE)
        String name,

        String place
) {

    private static final String NAME_PLEASE = "Type your first name, like Aman";
}
