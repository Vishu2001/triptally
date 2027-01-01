package dev.vishal.triptally.accounts.model;

import java.util.UUID;

/**
 * Someone who signed in with Google.
 *
 * @param name  their first name, as friends read it next to a vote
 * @param email only for themselves, in their profile. Null until Google tells us one
 */
public record Account(UUID id, String name, String email) {
}
