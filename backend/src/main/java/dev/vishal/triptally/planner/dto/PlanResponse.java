package dev.vishal.triptally.planner.dto;

import java.time.LocalDate;
import java.util.List;

/**
 * DTO: what POST /api/plans returns. Every travel option is included (available or not),
 * so the UI can show a comparison and switch between them without another request.
 *
 * @param startZone the Delhi zone to put in a share link (the nearest one when planning from GPS), or null
 * @param startCity the city to put in a share link when starting outside Delhi NCR, or null
 * @param startName the city whose stations and airport the plan uses, e.g. "Kannur"
 * @param startTown the smaller town it starts from, or null, e.g. "Taliparamba"
 * @param fromCode  short code for the start, e.g. DEL or BOM
 * @param toCode    code of the airport flights land at, e.g. DED for Mussoorie, or null when nobody flies there
 * @param people    everyone, children included
 * @param children  how many of them are 5 to 11
 * @param toddlers  how many are 2 to 4
 * @param infants   how many are under 2: they fly on a lap
 * @param startDate the day they leave, or null when the plan uses usual prices
 * @param endDate   the day they're back home, or null
 * @param selected  mode to show first; null when no option fits the number of days
 */
public record PlanResponse(
        DestinationSummary destination,
        String from,
        String startZone,
        String startCity,
        String startName,
        String startTown,
        String fromCode,
        String toCode,
        boolean fromLocation,
        String tier,
        int people,
        int children,
        int toddlers,
        int infants,
        int days,
        LocalDate startDate,
        LocalDate endDate,
        String requestedMode,
        List<TravelOptionDto> options,
        String selected,
        String cheapest,
        String fastest,
        String note,
        String tip
) {

    /**
     * @param notice something to know before booking, such as when the place is closed; or null
     * @param closed the place is closed on the dates of this trip
     */
    public record DestinationSummary(String key, String name, String state, String emoji, String bestMonths, int idealDays,
                                     List<dev.vishal.triptally.catalog.model.PlaceIdea> morePlaces, String notice, boolean closed) {
    }

    public record TravelOptionDto(
            String mode,
            String label,
            boolean available,
            String reason,
            int total,
            int perPerson,
            int perChild,
            int perToddler,
            int perInfant,
            double hoursOneWay,
            double travelHours,
            int nights,
            boolean overnight,
            boolean rushed,
            int easierDays,
            int easierNights,
            List<CostLineDto> lines,
            List<ItineraryDayDto> itinerary,
            List<PriceChangeDto> priceChanges,
            OneStopDto oneStop,
            List<ChildNoteDto> childNotes
    ) {
    }

    /** One rule about children's fares; source and url say where it was read, and are null for our own assumptions. */
    public record ChildNoteDto(String text, String source, String url) {
    }

    /** Cheaper flights with a stop, offered on longer trips (null when there are none). */
    public record OneStopDto(int savingPerPerson, boolean chosen, List<LayoverDto> layovers) {
    }

    public record LayoverDto(String direction, int minutes) {
    }

    /** What the dates did to one price: percent against the usual price, and why. */
    public record PriceChangeDto(String what, int percent, String reason) {
    }

    public record CostLineDto(String group, String label, String detail, int amount) {
    }

    public record ItineraryDayDto(int day, String title, String type, List<String> items, int ticketsPerPerson) {
    }
}
