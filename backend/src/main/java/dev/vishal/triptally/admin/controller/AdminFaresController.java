package dev.vishal.triptally.admin.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.vishal.triptally.common.exception.AdminAccessException;
import dev.vishal.triptally.fares.service.FlightFareUpdater;
import dev.vishal.triptally.planner.dto.TripDay;

/**
 * Flight fares found by the nightly job. Needs the admin token, like every /api/admin call.
 * <pre>
 * GET  /api/admin/fares         what was found, beside the fares in use
 * POST /api/admin/fares/check   look now instead of tonight
 * POST /api/admin/fares/apply   use the believed fares (a new catalog version)
 * </pre>
 */
@RestController
@RequestMapping("/api/admin/fares")
public class AdminFaresController {

    /** @param enabled false without an API token on the server */
    public record FaresView(boolean enabled, boolean autoApply, List<FlightFareUpdater.Suggestion> routes) {
    }

    private final FlightFareUpdater updater;

    public AdminFaresController(FlightFareUpdater updater) {
        this.updater = updater;
    }

    @GetMapping
    public FaresView view() {
        return new FaresView(updater.enabled(), updater.autoApply(), updater.suggestions());
    }

    @PostMapping("/check")
    public FaresView check() {
        if (!updater.enabled()) {
            throw new AdminAccessException(HttpStatus.CONFLICT, "Set TRAVELPAYOUTS_TOKEN on the server to check flight fares.");
        }
        updater.check(TripDay.today());
        return view();
    }

    @PostMapping("/apply")
    public FaresView apply() {
        updater.apply();
        return view();
    }
}
