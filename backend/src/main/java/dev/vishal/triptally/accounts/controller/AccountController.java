package dev.vishal.triptally.accounts.controller;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import dev.vishal.triptally.accounts.dto.AccountResponse;
import dev.vishal.triptally.accounts.dto.SignInRequest;
import dev.vishal.triptally.accounts.dto.SignInResponse;
import dev.vishal.triptally.accounts.model.Account;
import dev.vishal.triptally.accounts.model.SavedTrip;
import dev.vishal.triptally.accounts.service.AccountService;

/**
 * Signing in with Google, and the trips that are kept for whoever did.
 * <pre>
 * POST   /api/sign-in              back from Google, with its code: signs this device in
 * POST   /api/sign-out             signs this device out
 * GET    /api/me                   who's signed in, and their trips
 * DELETE /api/me                   deletes the account, with everything in it
 * POST   /api/me/trips             keeps these trips too, and answers with all of them
 * DELETE /api/me/trips/{place}     takes a trip off the list
 * </pre>
 * All but the first need the device's token: {@code Authorization: Bearer ...} (see {@link SignedInResolver}).
 */
@RestController
@RequestMapping("/api")
public class AccountController {

    /** What a browser planned before it was signed in. There are fewer places than this. */
    public record NewTrips(@NotNull(message = "Which trips?") @Size(max = 200, message = "That's too many trips") List<@Valid @NotNull SavedTrip> trips) {
    }

    private final AccountService accounts;

    public AccountController(AccountService accounts) {
        this.accounts = accounts;
    }

    /** @param site browsers send it by themselves, and only our own website gets this far (CorsConfig) */
    @PostMapping("/sign-in")
    public SignInResponse signIn(@Valid @RequestBody SignInRequest request, @RequestHeader(HttpHeaders.ORIGIN) String site) {
        return accounts.signIn(request, site);
    }

    @PostMapping("/sign-out")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void signOut(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        accounts.signOut(authorization);
    }

    @GetMapping("/me")
    public AccountResponse me(Account account) {
        return accounts.look(account);
    }

    @DeleteMapping("/me")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Account account) {
        accounts.delete(account);
    }

    @PostMapping("/me/trips")
    public AccountResponse keep(Account account, @Valid @RequestBody NewTrips planned) {
        return accounts.keep(account, planned.trips());
    }

    @DeleteMapping("/me/trips/{place}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeTrip(Account account, @PathVariable String place) {
        accounts.removeTrip(account, place);
    }
}
