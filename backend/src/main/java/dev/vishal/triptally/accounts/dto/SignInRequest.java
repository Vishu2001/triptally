package dev.vishal.triptally.accounts.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * DTO: the JSON body of POST /api/sign-in, from a browser that's back from Google.
 *
 * @param code     from Google. It works once
 * @param verifier made up by the browser before it went. Google knows only its hash, so a stolen code alone is useless (PKCE)
 * @param nonce    made up by the browser too. Google repeats it in its answer, so an answer for someone else doesn't fit
 */
public record SignInRequest(
        @NotBlank(message = AGAIN)
        @Size(max = 2000, message = AGAIN)
        String code,

        @NotNull(message = AGAIN)
        @Pattern(regexp = "[A-Za-z0-9_-]{43,128}", message = AGAIN)
        String verifier,

        @NotNull(message = AGAIN)
        @Pattern(regexp = "[A-Za-z0-9_-]{20,128}", message = AGAIN)
        String nonce
) {

    private static final String AGAIN = "Please sign in again.";
}
