package dev.vishal.triptally.catalog.model;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/**
 * places.json: facts that plans from any city need. Where things are and how far apart, not what
 * they cost: prices stay in the catalog, where the admin page can change them.
 *
 * @param bigCities where most trips start: city keys, and a Delhi zone's for Delhi. The page of a place has its price from each
 * @param railVia   for some stations, the one before it that every train from the main lines comes through. A single railway leads
 *                  into the North-East, past Bangladesh, and those to Gujarat's west coast go around the Gulf of Khambhat
 * @param directFlights for an airport, others that a direct flight connects it with. Each pair is here once
 */
public record Places(
        Map<String, Airport> airports,
        Map<String, CityFacts> cities,
        List<String> bigCities,
        Map<String, String> railVia,
        Map<String, DestinationFacts> destinations,
        List<FarTown> farTowns,
        Map<String, List<Integer>> flights,
        Map<String, Set<String>> directFlights
) {

    public static final String DELHI_AIRPORT = "DEL";

    public record Airport(String name, double lat, double lng) {

        public GeoPoint location() {
            return new GeoPoint(lat, lng);
        }
    }

    /**
     * @param state     the state it's in: each state's buses have their own rules
     * @param airport   code of the airport people fly from; not always in the city itself
     * @param airportKm road km from the city's centre
     * @param centre    the city's centre, where that isn't simply its main station: hill towns and islands; else null
     * @param stationKm road km from the centre to a main station in another town, else null
     * @param roadKm    road km to each destination, by destination key; null where no road goes
     */
    public record CityFacts(String state, String airport, int airportKm, GeoPoint centre, Integer stationKm, Map<String, Integer> roadKm) {
    }

    /**
     * @param mainCity         the big city that many of its visitors come from: the example on its page starts there
     * @param hillHours        extra hours the last mountain roads (or town traffic) take
     * @param byRoad           false when the roads aren't a practical way there
     * @param airport          code of the airport to fly into
     * @param airportFromDelhi where flights from Delhi land; only in the file when that's another one
     * @param fly              where the airport leaves you, when it is not the same as on flights from Delhi
     * @param bus              the same for buses
     * @param farDays          titles of its sightseeing days that start too far away, or take too long, for a quick stop on the last morning
     */
    public record DestinationFacts(double lat, double lng, String mainCity, double hillHours, boolean byRoad, String airport,
                                   String airportFromDelhi, Arrival fly, Arrival bus, List<String> farDays) {

        public DestinationFacts {
            airportFromDelhi = airportFromDelhi == null ? airport : airportFromDelhi;
            farDays = farDays == null ? List.of() : List.copyOf(farDays);
        }

        public GeoPoint location() {
            return new GeoPoint(lat, lng);
        }
    }

    /**
     * A town the roads reach the long way round, over mountains or around water, where an estimate from
     * the map would be far too short. Places near it use its figures too.
     *
     * @param city   the city whose stations it uses: the quickest to reach, not always the nearest
     * @param cityKm road km to that city
     * @param roadKm road km to each destination, as in {@link CityFacts}
     */
    public record FarTown(double lat, double lng, String city, int cityKm, Map<String, Integer> roadKm) {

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

    /** Null for a city that isn't in the file. */
    public String stateOf(City city) {
        CityFacts facts = cities.get(city.key());
        return facts == null ? null : facts.state();
    }

    /** The usual flight as of the day places.json was made: the starting point until newer fares are fetched. The way back costs about the same. */
    public Optional<UsualFlight> flight(String from, String to) {
        return Optional.ofNullable(flights.getOrDefault(from + "-" + to, flights.get(to + "-" + from)))
                .map(f -> new UsualFlight(f.get(0), f.get(1), f.get(2), false));
    }

    public boolean fliesDirect(String from, String to) {
        return directFlights.getOrDefault(from, Set.of()).contains(to) || directFlights.getOrDefault(to, Set.of()).contains(from);
    }
}
