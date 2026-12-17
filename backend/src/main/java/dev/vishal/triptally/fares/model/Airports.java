package dev.vishal.triptally.fares.model;

import java.util.Map;
import java.util.Optional;

/** Which airport serves each destination that has flights from Delhi, as fare sources know it. City codes cover all of a city's airports. */
public final class Airports {

    public static final String DELHI = "DEL";

    private static final Map<String, String> BY_DESTINATION = Map.ofEntries(
            Map.entry("mussoorie", "DED"), Map.entry("rishikesh", "DED"), Map.entry("manali", "KUU"),
            Map.entry("nainital", "PGH"), Map.entry("jaipur", "JAI"), Map.entry("goa", "GOI"),
            Map.entry("udaipur", "UDR"), Map.entry("varanasi", "VNS"), Map.entry("amritsar", "ATQ"),
            Map.entry("mcleodganj", "DHM"), Map.entry("jaisalmer", "JSA"), Map.entry("leh", "IXL"),
            Map.entry("darjeeling", "IXB"), Map.entry("munnar", "COK"));

    private Airports() {
    }

    public static Optional<String> of(String destinationKey) {
        return Optional.ofNullable(BY_DESTINATION.get(destinationKey));
    }
}
