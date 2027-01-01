package dev.vishal.triptally.accounts.client;

import java.net.http.HttpClient;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Optional;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * Asks Google who has just signed in. A browser comes back from Google's page with a code, and Google tells us who it stands
 * for only together with our secret: https://developers.google.com/identity/openid-connect/openid-connect#exchangecode
 */
@Component
public class GoogleClient {

    /**
     * @param id    the number Google knows them by. It never changes, and an email can
     * @param name  their first name as they typed it at Google, or ""
     * @param email their email address, or null when Google hasn't checked that it's theirs
     */
    public record Person(String id, String name, String email) {
    }

    private static final Logger log = LoggerFactory.getLogger(GoogleClient.class);
    private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(3);
    private static final Duration READ_TIMEOUT = Duration.ofSeconds(8);
    /** Google writes it both ways. */
    private static final Set<String> GOOGLE = Set.of("https://accounts.google.com", "accounts.google.com");

    private final RestClient http;
    private final JsonMapper json;
    private final String clientId;
    private final String secret;

    public GoogleClient(JsonMapper json,
                        @Value("${app.google.token-url}") String tokenUrl,
                        @Value("${app.google.client-id}") String clientId,
                        @Value("${app.google.client-secret}") String secret) {
        JdkClientHttpRequestFactory requests = new JdkClientHttpRequestFactory(
                HttpClient.newBuilder().connectTimeout(CONNECT_TIMEOUT).build());
        requests.setReadTimeout(READ_TIMEOUT);
        this.http = RestClient.builder().baseUrl(tokenUrl).requestFactory(requests).build();
        this.json = json;
        this.clientId = clientId.strip();
        this.secret = secret.strip();
    }

    /** False until our client at Google is set up: nobody can sign in then, and everything else works. */
    public boolean enabled() {
        return !clientId.isEmpty() && !secret.isEmpty();
    }

    /**
     * @param returnedTo the page Google sent them back to. Google checks that it's the one it was asked for
     * @return empty when the code doesn't work: it was used before, it's too old, or it's made up
     */
    public Optional<Person> whoIs(String code, String verifier, String nonce, String returnedTo) {
        MultiValueMap<String, String> question = new LinkedMultiValueMap<>();
        question.add("grant_type", "authorization_code");
        question.add("client_id", clientId);
        question.add("client_secret", secret);
        question.add("code", code);
        question.add("code_verifier", verifier);
        question.add("redirect_uri", returnedTo);
        try {
            String answer = http.post().contentType(MediaType.APPLICATION_FORM_URLENCODED).body(question).retrieve().body(String.class);
            return read(json.readTree(answer == null ? "" : answer).path("id_token").asString(""), nonce);
        } catch (HttpClientErrorException.BadRequest e) {
            log.info("Google refused a sign-in: {}", e.getResponseBodyAsString());
            return Optional.empty();
        } catch (RestClientException | JacksonException | IllegalArgumentException e) {
            log.warn("Couldn't ask Google who signed in: {}", e.getMessage());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Google didn't answer. Please try again.");
        }
    }

    /**
     * The ID token: three parts with dots between them, and the middle one says who it is. The last one is Google's signature.
     * That's for tokens that came through someone's hands. This one came straight from Google, over https.
     */
    private Optional<Person> read(String token, String nonce) {
        String[] parts = token.split("\\.");
        if (parts.length != 3) {
            throw new IllegalArgumentException("no ID token in the answer");
        }
        JsonNode says = json.readTree(Base64.getUrlDecoder().decode(parts[1]));
        String id = says.path("sub").asString("");
        boolean fits = GOOGLE.contains(says.path("iss").asString("")) && says.path("aud").asString("").equals(clientId)
                && says.path("nonce").asString("").equals(nonce) && says.path("exp").asLong(0) > Instant.now().getEpochSecond();
        if (!fits || id.isBlank()) {
            log.warn("An ID token that isn't for this sign-in");
            return Optional.empty();
        }
        String email = says.path("email_verified").asBoolean(false) ? says.path("email").asString(null) : null;
        return Optional.of(new Person(id, says.path("given_name").asString(says.path("name").asString("")), email));
    }
}
