package dev.vishal.triptally.places.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import dev.vishal.triptally.places.model.PlaceRequest;
import dev.vishal.triptally.places.repository.PlaceRequestStore;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

/**
 * "My place isn't listed".
 * <pre>
 * POST /api/place-requests               anyone: ask for a place
 * GET  /api/admin/place-requests         the owner: what was asked for (admin token)
 * POST /api/admin/place-requests/done    the owner: added or not wanted, take it off the list
 * </pre>
 */
@RestController
public class PlaceRequestController {

    /** A name in any script. No digits, links or markup: this is read by a person. */
    public record NewPlace(
            @NotNull(message = "Type the place's name")
            @Pattern(regexp = "\\s*[\\p{L}\\p{M}][\\p{L}\\p{M} .,'()&–-]{1,58}", message = "Type just the place's name, like Ooty")
            String name) {
    }

    public record DonePlace(@NotBlank String key) {
    }

    private final PlaceRequestStore store;

    public PlaceRequestController(PlaceRequestStore store) {
        this.store = store;
    }

    @PostMapping("/api/place-requests")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void ask(@Valid @RequestBody NewPlace place) {
        if (!store.add(place.name().strip().replaceAll("\\s+", " "))) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "We've had a lot of requests today. Please try again tomorrow.");
        }
    }

    @GetMapping("/api/admin/place-requests")
    public List<PlaceRequest> list() {
        return store.list();
    }

    @PostMapping("/api/admin/place-requests/done")
    public List<PlaceRequest> done(@Valid @RequestBody DonePlace place) {
        store.remove(place.key());
        return store.list();
    }
}
