package dev.vishal.triptally.common.limits;

import java.time.Duration;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.cors.CorsUtils;
import org.springframework.web.servlet.HandlerInterceptor;

import dev.vishal.triptally.common.exception.TooManyRequestsException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Stops one address from keeping the server busy. Generous on purpose: Indian mobile networks put many
 * phones behind one address, and a real visitor makes a handful of requests a minute.
 * Asking for a new place or for a vote writes to the database, and signing in asks Google, so each of these has its own,
 * lower limit.
 */
@Component
public class RateLimitInterceptor implements HandlerInterceptor {

    /** How often one address may POST to a path in an hour, and what it's told after that. */
    private record HourlyLimit(String path, int most, String message, Counter counter) {

        HourlyLimit(String path, int most, String message) {
            this(path, most, message, new Counter(Duration.ofHours(1)));
        }

        boolean isOver(HttpServletRequest request) {
            return request.getMethod().equals("POST") && request.getRequestURI().equals(path) && counter.add(request.getRemoteAddr()) > most;
        }
    }

    private final Counter requests = new Counter(Duration.ofMinutes(1));
    private final int requestsPerMinute;
    private final List<HourlyLimit> hourly;

    public RateLimitInterceptor(@Value("${app.limits.requests-per-minute}") int requestsPerMinute,
            @Value("${app.limits.places-per-hour}") int placesPerHour, @Value("${app.limits.polls-per-hour}") int pollsPerHour,
            @Value("${app.limits.sign-ins-per-hour}") int signInsPerHour) {
        this.requestsPerMinute = requestsPerMinute;
        this.hourly = List.of(
                new HourlyLimit("/api/place-requests", placesPerHour, "Thanks, that's plenty of places for now. Please try again in an hour."),
                new HourlyLimit("/api/polls", pollsPerHour, "That's plenty of polls for now. Please try again in an hour."),
                new HourlyLimit("/api/sign-in", signInsPerHour, "A lot of people signed in from here just now. Please try again in an hour."));
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (CorsUtils.isPreFlightRequest(request)) {
            return true;
        }
        if (requests.add(request.getRemoteAddr()) > requestsPerMinute) {
            throw new TooManyRequestsException("That's a lot of requests at once. Please try again in a minute.");
        }
        hourly.stream().filter(limit -> limit.isOver(request)).findFirst().ifPresent(limit -> {
            throw new TooManyRequestsException(limit.message());
        });
        return true;
    }
}
