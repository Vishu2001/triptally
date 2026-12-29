package dev.vishal.triptally.accounts.service;

import java.util.List;
import java.util.Optional;

import dev.vishal.triptally.accounts.dto.AccountResponse;
import dev.vishal.triptally.accounts.dto.SignInRequest;
import dev.vishal.triptally.accounts.dto.SignInResponse;
import dev.vishal.triptally.accounts.model.Account;
import dev.vishal.triptally.accounts.model.SavedTrip;

/** Service contract for signing in with Google, and for the trips that are kept for whoever did. */
public interface AccountService {

    /** @param site where they signed in, like https://trip-tally.pages.dev */
    SignInResponse signIn(SignInRequest request, String site);

    /**
     * Who sends a request.
     *
     * @param authorization the request's Authorization header, or null: they aren't signed in
     * @throws org.springframework.web.server.ResponseStatusException 401 when that sign-in is over
     */
    Optional<Account> find(String authorization);

    void signOut(String authorization);

    AccountResponse look(Account account);

    /** The answer has these trips in it, and the ones from their other devices. */
    AccountResponse keep(Account account, List<SavedTrip> trips);

    void removeTrip(Account account, String place);

    /** With everything in it. */
    void delete(Account account);
}
