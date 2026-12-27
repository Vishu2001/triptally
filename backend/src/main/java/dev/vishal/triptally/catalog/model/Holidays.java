package dev.vishal.triptally.catalog.model;

import java.time.LocalDate;
import java.util.Map;
import java.util.Set;
import java.util.SortedMap;

/**
 * holidays.json: the days offices are closed, from each government's own list for the year.
 * Add the next year's when the lists are out, usually by December.
 *
 * @param byTheMoon names of the holidays that can still move by a day
 * @param lists     one for each state whose list differs from {@link #INDIA}'s
 */
public record Holidays(LocalDate checkedOn, Set<String> byTheMoon, Map<String, HolidayList> lists) {

    /** The central government's list, also for the states without their own here. */
    public static final String INDIA = "India";

    /** @param days each holiday's name, by date. One on a Sunday gives no extra day off, but belongs on the calendar. */
    public record HolidayList(String source, SortedMap<LocalDate, String> days) {
    }

    /** Whose list people in this state go by. */
    public String listFor(String state) {
        return state != null && lists.containsKey(state) ? state : INDIA;
    }
}
