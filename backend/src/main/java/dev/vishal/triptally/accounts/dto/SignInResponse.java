package dev.vishal.triptally.accounts.dto;

/**
 * DTO: this device is signed in.
 *
 * @param token the device sends it with its requests from now on. We only keep its hash
 */
public record SignInResponse(String token, String name, String email) {
}
