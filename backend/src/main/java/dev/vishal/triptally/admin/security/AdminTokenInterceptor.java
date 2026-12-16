package dev.vishal.triptally.admin.security;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.cors.CorsUtils;
import org.springframework.web.servlet.HandlerInterceptor;

import dev.vishal.triptally.common.exception.AdminAccessException;
import dev.vishal.triptally.common.exception.TooManyRequestsException;
import dev.vishal.triptally.common.limits.Counter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Guards /api/admin/** with one shared secret: {@code Authorization: Bearer <ADMIN_TOKEN>}.
 * Enough for a single site owner; with no token configured, admin is switched off entirely.
 * Guessing is hopeless: the token is long, and an address is locked out for a while after a few wrong ones.
 */
@Component
public class AdminTokenInterceptor implements HandlerInterceptor {

    private static final String PREFIX = "Bearer ";

    private static final int WRONG_ALLOWED = 10;

    private final byte[] token;
    private final Counter wrong = new Counter(Duration.ofMinutes(15));

    public AdminTokenInterceptor(@Value("${app.admin.token}") String token, @Value("${app.admin.token-min-length}") int minLength) {
        if (!token.isBlank() && token.length() < minLength) {
            throw new IllegalStateException("ADMIN_TOKEN is too short: use at least " + minLength + " characters (openssl rand -hex 24).");
        }
        this.token = token.isBlank() ? null : token.getBytes(StandardCharsets.UTF_8);
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (CorsUtils.isPreFlightRequest(request)) {
            return true; // the browser's CORS check carries no token; the real request will
        }
        if (token == null) {
            throw new AdminAccessException(HttpStatus.FORBIDDEN, "Admin is turned off: set ADMIN_TOKEN on the server to use it.");
        }
        if (wrong.of(request.getRemoteAddr()) >= WRONG_ALLOWED) {
            throw new TooManyRequestsException("Too many wrong tokens. Please try again in 15 minutes.");
        }
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        byte[] given = header != null && header.startsWith(PREFIX)
                ? header.substring(PREFIX.length()).getBytes(StandardCharsets.UTF_8) : new byte[0];
        // Constant-time comparison: how long it takes doesn't reveal how much of the token was right.
        if (!MessageDigest.isEqual(token, given)) {
            wrong.add(request.getRemoteAddr());
            throw new AdminAccessException(HttpStatus.UNAUTHORIZED, "Wrong or missing admin token.");
        }
        return true;
    }
}
