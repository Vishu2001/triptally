package dev.vishal.triptally.accounts.model;

import java.util.UUID;

/**
 * Someone who signed in with Google.
 *
 * @param name their first name, as friends read it next to a vote
 */
public record Account(UUID id, String name) {
}
