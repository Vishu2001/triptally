package dev.vishal.triptally.common.exception;

import java.util.LinkedHashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * One place that turns exceptions into RFC 9457 "problem details" JSON, so no controller
 * needs try/catch. Example:
 * <pre>
 * { "status": 400, "title": "Invalid request", "detail": "...",
 *   "errors": { "people": "At least 1 person" } }
 * </pre>
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    /** @Valid failed → 400 with one message per field. */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    ProblemDetail handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new LinkedHashMap<>();
        for (FieldError fe : ex.getBindingResult().getFieldErrors()) {
            errors.putIfAbsent(fe.getField(), fe.getDefaultMessage()); // first error per field
        }
        return invalid("Some fields need fixing.", errors);
    }

    /** Zone / destination / tier not in the catalog → 400. */
    @ExceptionHandler(UnknownOptionException.class)
    ProblemDetail handleUnknownOption(UnknownOptionException ex) {
        return invalid(ex.getMessage(), Map.of(ex.field(), ex.getMessage()));
    }

    /** GPS location far from every city we start from → 422: valid request, but we can't plan from there yet. */
    @ExceptionHandler(OutsideServiceAreaException.class)
    ProblemDetail handleOutsideArea(OutsideServiceAreaException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.UNPROCESSABLE_CONTENT, ex.getMessage());
        problem.setTitle("Outside service area");
        problem.setProperty("errors", Map.of("location", ex.getMessage()));
        return problem;
    }

    /** A catalog edit that would break plans → 400 with every problem listed. */
    @ExceptionHandler(InvalidCatalogException.class)
    ProblemDetail handleInvalidCatalog(InvalidCatalogException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, ex.getMessage());
        problem.setTitle("Invalid catalog");
        problem.setProperty("problems", ex.problems());
        return problem;
    }

    /** /api/admin without the right token → 401, or admin turned off → 403. */
    @ExceptionHandler(AdminAccessException.class)
    ProblemDetail handleAdminAccess(AdminAccessException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(ex.status(), ex.getMessage());
        problem.setTitle(ex.status() == HttpStatus.UNAUTHORIZED ? "Sign-in needed" : "Admin is off");
        return problem;
    }

    /** One visitor asking too often → 429. */
    @ExceptionHandler(TooManyRequestsException.class)
    ProblemDetail handleTooMany(TooManyRequestsException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.TOO_MANY_REQUESTS, ex.getMessage());
        problem.setTitle("Too many requests");
        return problem;
    }

    /** Missing body / broken JSON → 400. */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    ProblemDetail handleUnreadable(HttpMessageNotReadableException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST, "The request body is missing or isn't valid JSON.");
        problem.setTitle("Malformed request");
        return problem;
    }

    /** Anything unexpected → 500 without leaking internals to the client (details go to the log). */
    @ExceptionHandler(Exception.class)
    ProblemDetail handleUnexpected(Exception ex) {
        // Spring's own HTTP errors (404, 405, ...) already carry the right status.
        if (ex instanceof ErrorResponse errorResponse) {
            return errorResponse.getBody();
        }
        log.error("Unhandled error", ex);
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.INTERNAL_SERVER_ERROR, "Something went wrong on our side. Please try again.");
        problem.setTitle("Internal error");
        return problem;
    }

    private static ProblemDetail invalid(String detail, Map<String, String> errors) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, detail);
        problem.setTitle("Invalid request");
        problem.setProperty("errors", errors);
        return problem;
    }
}
