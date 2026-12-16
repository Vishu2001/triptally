package dev.vishal.triptally.fares.client;

import java.net.http.HttpClient;
import java.time.Duration;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.Map;
import java.util.TreeMap;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import dev.vishal.triptally.fares.model.Ticket;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * Fares from the Travelpayouts (Aviasales) Data API: the cheapest tickets its users found lately.
 * They're recent, not live: https://support.travelpayouts.com/hc/en-us/articles/203956163
 */
@Component
public class TravelpayoutsClient implements FareSource {

    private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(2);
    private static final Duration READ_TIMEOUT = Duration.ofSeconds(4);

    private final RestClient http;
    private final JsonMapper json;
    private final String token;
    private final String market;

    public TravelpayoutsClient(JsonMapper json,
                               @Value("${app.fares.url}") String url,
                               @Value("${app.fares.token}") String token,
                               @Value("${app.fares.market}") String market) {
        JdkClientHttpRequestFactory requests = new JdkClientHttpRequestFactory(
                HttpClient.newBuilder().connectTimeout(CONNECT_TIMEOUT).build());
        requests.setReadTimeout(READ_TIMEOUT);
        this.http = RestClient.builder().baseUrl(url).requestFactory(requests).build();
        this.json = json;
        this.token = token.strip();
        this.market = market;
    }

    @Override
    public boolean enabled() {
        return !token.isEmpty();
    }

    @Override
    public Map<LocalDate, Ticket> cheapestByDay(String from, String to, YearMonth month, boolean directOnly) {
        try {
            String body = http.get()
                    .uri(u -> u.path("/aviasales/v3/grouped_prices")
                            .queryParam("origin", from).queryParam("destination", to)
                            .queryParam("departure_at", month).queryParam("group_by", "departure_at")
                            .queryParam("currency", "inr").queryParam("market", market)
                            .queryParam("direct", directOnly)
                            .build())
                    .header("X-Access-Token", token) // a header, not the URL: URLs end up in logs
                    .retrieve()
                    .body(String.class);
            return read(json.readTree(body == null ? "" : body));
        } catch (RestClientException | JacksonException e) {
            throw new FareSourceException("No fares for " + from + " → " + to + " in " + month + " (" + e.getMessage() + ")", e);
        }
    }

    private static Map<LocalDate, Ticket> read(JsonNode answer) {
        if (!answer.path("success").asBoolean(false)) {
            throw new FareSourceException("The fare source refused: " + answer.path("error").asString("no reason given"));
        }
        Map<LocalDate, Ticket> fares = new TreeMap<>();
        for (Map.Entry<String, JsonNode> day : answer.path("data").properties()) {
            JsonNode ticket = day.getValue();
            requireRupees(answer, ticket);
            int price = (int) Math.round(ticket.path("price").asDouble(0));
            if (price <= 0) {
                continue;
            }
            try {
                // "duration" is the whole journey, "duration_to" only the time in the air.
                int total = ticket.path("duration").asInt(0);
                fares.put(LocalDate.parse(day.getKey()),
                        new Ticket(price, ticket.path("transfers").asInt(0), ticket.path("duration_to").asInt(total), total));
            } catch (DateTimeParseException e) {
                throw new FareSourceException("Expected fares by day, got " + day.getKey(), e);
            }
        }
        return fares;
    }

    /**
     * The API's default currency is the ruble, which is worth about as much as the rupee: a mix-up
     * would look believable. So a fare counts only if the answer itself says rupees.
     */
    private static void requireRupees(JsonNode answer, JsonNode ticket) {
        String currency = answer.path("currency").asString("");
        boolean rupees = currency.isEmpty()
                ? ticket.path("link").asString("").toLowerCase().contains("expected_price_currency=inr")
                : currency.equalsIgnoreCase("inr");
        if (!rupees) {
            throw new FareSourceException("The fares aren't confirmed to be in rupees");
        }
    }
}
