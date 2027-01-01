package dev.vishal.triptally.accounts.service.impl;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.text.Normalizer;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import dev.vishal.triptally.accounts.client.GoogleClient;
import dev.vishal.triptally.accounts.client.GoogleClient.Person;
import dev.vishal.triptally.accounts.dto.AccountResponse;
import dev.vishal.triptally.accounts.dto.SignInRequest;
import dev.vishal.triptally.accounts.dto.SignInResponse;
import dev.vishal.triptally.accounts.model.Account;
import dev.vishal.triptally.accounts.model.AccountDeleted;
import dev.vishal.triptally.accounts.model.SavedTrip;
import dev.vishal.triptally.accounts.repository.AccountStore;
import dev.vishal.triptally.accounts.service.AccountService;
import dev.vishal.triptally.catalog.repository.CatalogRepository;

/** Google says who someone is, once. From then on the device has a token of our own. */
@Service
public class AccountServiceImpl implements AccountService {

    private static final Logger log = LoggerFactory.getLogger(AccountServiceImpl.class);

    /** The page of the website that Google sends everyone back to. It's in our client's settings at Google too. */
    static final String RETURN_PAGE = "/signed-in";

    private static final String PREFIX = "Bearer ";
    private static final int TOKEN_BYTES = 32;
    private static final Pattern TOKEN = Pattern.compile("[A-Za-z0-9_-]{43}");
    /** As long as a name in a poll. */
    private static final int NAME_LENGTH = 24;

    private final SecureRandom random = new SecureRandom();
    private final GoogleClient google;
    private final AccountStore store;
    private final CatalogRepository catalog;
    private final ApplicationEventPublisher events;

    public AccountServiceImpl(GoogleClient google, AccountStore store, CatalogRepository catalog, ApplicationEventPublisher events) {
        this.google = google;
        this.store = store;
        this.catalog = catalog;
        this.events = events;
    }

    @Override
    public SignInResponse signIn(SignInRequest request, String site) {
        if (!google.enabled()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Signing in is switched off at the moment.");
        }
        Person person = google.whoIs(request.code(), request.verifier(), request.nonce(), site + RETURN_PAGE)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "That didn't work. Please try again."));
        byte[] token = new byte[TOKEN_BYTES];
        random.nextBytes(token);
        String text = Base64.getUrlEncoder().withoutPadding().encodeToString(token);
        Account account = store.of(person.id(), firstName(person.name()), person.email());
        store.signIn(hash(text), account);
        return new SignInResponse(text, account.name(), account.email());
    }

    @Override
    public Optional<Account> find(String authorization) {
        if (authorization == null) {
            return Optional.empty();
        }
        return Optional.of(token(authorization).flatMap(token -> store.signedIn(hash(token)))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please sign in again.")));
    }

    @Override
    public void signOut(String authorization) {
        token(authorization).ifPresent(token -> store.signOut(hash(token)));
    }

    @Override
    public AccountResponse look(Account account) {
        return new AccountResponse(account.name(), account.email(), store.trips(account.id()));
    }

    /** A place we no longer have is left out: the rest still counts. */
    @Override
    public AccountResponse keep(Account account, List<SavedTrip> trips) {
        trips.stream().filter(trip -> catalog.findDestination(trip.place()).isPresent()).forEach(trip -> store.save(account.id(), trip));
        return look(account);
    }

    @Override
    public void removeTrip(Account account, String place) {
        store.removeTrip(account.id(), place);
    }

    @Override
    public void delete(Account account) {
        events.publishEvent(new AccountDeleted(account.id()));
        store.delete(account.id());
    }

    /** With the old polls: the database is awake then. */
    @Scheduled(cron = "0 40 3 * * *", zone = "Asia/Kolkata")
    void deleteOld() {
        log.info("Deleted {} old sign-ins", store.deleteOldSignIns());
    }

    /** Google lets people type anything. Friends read this one, so it has to pass for a name in a poll (NewVote). */
    static String firstName(String typed) {
        String letters = Normalizer.normalize(typed, Normalizer.Form.NFC).replaceAll("[^\\p{L}\\p{M}\\p{N}\\u200C\\u200D '’-]", " ")
                .replaceAll("\\s+", " ").replaceFirst("^[^\\p{L}\\p{M}\\p{N}]+", "");
        String name = letters.codePoints().limit(NAME_LENGTH).collect(StringBuilder::new, StringBuilder::appendCodePoint, StringBuilder::append).toString().strip();
        return name.isEmpty() ? "Friend" : name;
    }

    private static Optional<String> token(String authorization) {
        return Optional.of(authorization).filter(header -> header.startsWith(PREFIX)).map(header -> header.substring(PREFIX.length()))
                .filter(token -> TOKEN.matcher(token).matches());
    }

    /** A token is 32 random bytes, so nobody finds it by trying: a plain hash is enough, unlike for a password. */
    private static String hash(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.US_ASCII)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e); // every Java has it
        }
    }
}
