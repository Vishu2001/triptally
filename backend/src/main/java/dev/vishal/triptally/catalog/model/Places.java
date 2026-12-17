package dev.vishal.triptally.catalog.model;

import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * places.json: facts that plans from any city need. Where things are and how far apart, not what
 * they cost: prices stay in the catalog, where the admin page can change them.
 */
public record Places(
        Map<String, Airport> airports,
        Map<String, CityFacts> cities,
        Map<String, DestinationFacts> destinations,
        Map<String, List<Integer>> flights
) {

    public record Airport(String name, double lat, double lng) {

        public GeoPoint location() {
            return new GeoPoint(lat, lng);
        }
    }

    /**
     * @param airport   code of the airport people fly from; not always in the city itself
     * @param airportKm road km from the city's centre
     * @param roadKm    road km to each destination, by destination key
     */
    public record CityFacts(String airport, int airportKm, Map<String, Integer> roadKm) {
    }

    /**
     * @param hillHours extra hours the last mountain roads (or town traffic) take
     * @param byRoad    false when the roads aren't a practical way there
     * @param airport   code of the airport to fly into
     * @param fly       where that airport leaves you, when it is not the same as on flights from Delhi
     * @param bus       the same for buses
     */
    public record DestinationFacts(double lat, double lng, double hillHours, boolean byRoad, String airport, Arrival fly, Arrival bus) {

        public GeoPoint location() {
            return new GeoPoint(lat, lng);
        }
    }

    public record Arrival(String arrival, LastMile lastMile) {
    }

    /** What a flight usually costs (cheapest seat, one way), how many stops it makes, and its minutes from take-off to landing. */
    public record UsualFlight(int fare, int stops, int minutes, boolean estimated) {

        public double hours() {
            return minutes / 60.0;
        }
    }

    /** The usual flight as of the day places.json was made: the starting point until newer fares are fetched. */
    public Optional<UsualFlight> flight(String from, String to) {
        return Optional.ofNullable(flights.get(from + "-" + to)).map(f -> new UsualFlight(f.get(0), f.get(1), f.get(2), false));
    }
}
