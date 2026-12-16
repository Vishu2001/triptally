package dev.vishal.triptally.common.limits;

import java.time.Duration;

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
 * Asking for a new place writes to the database, so that has its own, lower limit.
 */
@Component
public class RateLimitInterceptor implements HandlerInterceptor {

    private final Counter requests = new Counter(Duration.ofMinutes(1));
    private final Counter places = new Counter(Duration.ofHours(1));
    private final int requestsPerMinute;
    private final int placesPerHour;

    public RateLimitInterceptor(@Value("${app.limits.requests-per-minute}") int requestsPerMinute,
            @Value("${app.limits.places-per-hour}") int placesPerHour) {
        this.requestsPerMinute = requestsPerMinute;
        this.placesPerHour = placesPerHour;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (CorsUtils.isPreFlightRequest(request)) {
            return true;
        }
        String visitor = request.getRemoteAddr();
        if (requests.add(visitor) > requestsPerMinute) {
            throw new TooManyRequestsException("That's a lot of requests at once. Please try again in a minute.");
        }
        if (request.getRequestURI().equals("/api/place-requests") && places.add(visitor) > placesPerHour) {
            throw new TooManyRequestsException("Thanks, that's plenty of places for now. Please try again in an hour.");
        }
        return true;
    }
}
