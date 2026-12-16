package dev.vishal.triptally.fares.client;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Map;

import dev.vishal.triptally.fares.model.Ticket;

/** Where recent flight fares come from (Travelpayouts today). */
public interface FareSource {

    /** False without an API token: the site then works from the catalog's prices alone. */
    boolean enabled();

    /**
     * The cheapest recent one-way ticket for each day of a month. Days nobody searched for are missing.
     *
     * @param from       airport or city code, e.g. DEL
     * @param directOnly false = the cheapest of all, whatever its stops
     * @throws FareSourceException when the source can't be reached or its answer can't be trusted
     */
    Map<LocalDate, Ticket> cheapestByDay(String from, String to, YearMonth month, boolean directOnly);
}
