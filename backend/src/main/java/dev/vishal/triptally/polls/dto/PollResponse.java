package dev.vishal.triptally.polls.dto;

import java.time.LocalDate;
import java.util.List;

/**
 * DTO: a poll for its page. Everything that's in the link to a plan is here too, so each trip can open its own.
 *
 * @param from  where they start, as it's shown
 * @param votes in the order they were given
 * @param mine  the place voted for by the account that asks, or null
 */
public record PollResponse(
        String id,
        String from,
        String zone,
        String city,
        Double lat,
        Double lng,
        String town,
        int people,
        int children,
        int toddlers,
        int infants,
        List<Trip> trips,
        List<Vote> votes,
        String mine
) {

    /**
     * @param mode      the way of travelling its plan shows
     * @param startDate the day they leave home, or null: none was picked, or it has passed
     * @param perPerson each person's share now, the same as on the plan (with children along, each adult's);
     *                  null when the trip can't be made any more
     */
    public record Trip(String destination, String name, int days, String tier, String mode, LocalDate startDate, boolean oneStop,
                       int nights, double hoursOneWay, Integer perPerson) {
    }

    public record Vote(String name, String place) {
    }
}
