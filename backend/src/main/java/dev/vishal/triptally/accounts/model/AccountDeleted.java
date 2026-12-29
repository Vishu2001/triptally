package dev.vishal.triptally.accounts.model;

import java.util.UUID;

/** Someone deletes their account: whatever else is kept under its number has to go now. */
public record AccountDeleted(UUID account) {
}
