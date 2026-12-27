package dev.vishal.triptally.planner.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * DTO: the long weekends still to come, each with places to go from one start.
 *
 * @param from      the start, as the traveller would call it
 * @param list      whose holidays these are: "India" or a state
 * @param lists     all of them, to pick another one
 * @param checkedOn when the lists were last compared with the official ones
 * @param weekends  without a leave, or with one
 * @param breaks    nine days or more for two or three leaves; they contain some of the weekends
 */
public record LongWeekendResponse(String from, String list, List<String> lists, LocalDate checkedOn,
                                  List<Weekend> weekends, List<Weekend> breaks) {

    /**
     * @param leaves   the working days to take off
     * @param holidays their names by date, also those on a Saturday or Sunday
     * @param mayMove  one of them follows the moon, so it can still move by a day
     */
    public record Weekend(String name, LocalDate from, LocalDate to, int days, List<LocalDate> leaves,
                          Map<LocalDate, String> holidays, boolean mayMove, List<Trip> trips) {
    }

    /**
     * What POST /api/plans needs to open this trip, and what it costs.
     *
     * @param start the day they leave home: the evening before the first day off when they travel by night
     */
    public record Trip(String destination, String name, LocalDate start, int days, String mode, double hoursOneWay,
                       int perPerson, boolean offSeason) {
    }
}
