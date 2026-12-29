package dev.vishal.triptally.planner.engine;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.IntStream;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.model.City;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.GeoPoint;
import dev.vishal.triptally.catalog.model.Hub;
import dev.vishal.triptally.catalog.model.LastMile;
import dev.vishal.triptally.catalog.model.Places;
import dev.vishal.triptally.catalog.model.Places.UsualFlight;
import dev.vishal.triptally.catalog.model.Route;
import dev.vishal.triptally.catalog.model.Station;
import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.fares.service.UsualFlights;
import dev.vishal.triptally.planner.model.Leg;
import dev.vishal.triptally.planner.model.Origin;

/**
 * How to get from a start to a destination by each way of travelling.
 *
 * From Delhi: the catalog's hand-checked routes. From any other city it works them out:
 * trains from the rail distance, road trips and buses from the real road distance, flights from
 * recent fares (or an estimate by distance when nobody searched for that route lately).
 */
@Component
public class LegFinder {

    /** Closer than this to the destination, you're in it. */
    static final int ALREADY_THERE_KM = 25;
    /** Beyond this, a day on the road or a night on a bus isn't practical any more. */
    static final int FARTHEST_CAB_KM = 800;
    static final int FARTHEST_BUS_KM = 750;
    static final int SHORTEST_BUS_KM = 40;
    /** Closer than this, only a direct flight makes sense. */
    static final int SHORTEST_FLIGHT_WITH_STOP_KM = 350;
    /** When driving to and from the airports is more than this share of the whole way, flying makes no sense. */
    static final double MOST_DRIVING_TO_FLY = 0.6;
    /** Average Mail/Express speed including stops, for journeys without a known timing. */
    static final double AVG_TRAIN_KMPH = 55;
    /** On highways, with breaks: what the hand-checked road trips from Delhi come to. */
    static final double AVG_CAB_KMPH = 57;
    static final double BUS_SLOWER = 1.15;
    static final String BUS_STAND = "bus stand";
    /** Getting to a station or airport up to this far away fits in the hour allowed before departure. */
    static final int IN_TOWN_KM = 30;
    /** On ordinary roads, from a smaller town to its nearest station or airport. */
    static final double TO_STATION_KMPH = 45;

    /** A way to go, or why there is none. */
    public record Found(Leg leg, String reason) {

        static Found of(Leg leg) {
            return new Found(leg, null);
        }

        static Found none(String reason) {
            return new Found(null, reason);
        }
    }

    private final CatalogRepository catalog;
    private final Places places;
    private final DistanceCalculator distances;
    private final UsualFlights usualFlights;

    public LegFinder(CatalogRepository catalog, Places places, DistanceCalculator distances, UsualFlights usualFlights) {
        this.catalog = catalog;
        this.places = places;
        this.distances = distances;
        this.usualFlights = usualFlights;
    }

    public Found find(Origin origin, Destination dest, TravelMode mode) {
        if (isThere(origin, dest)) {
            return Found.none("You're already in " + dest.name());
        }
        if (origin.isDelhi()) {
            return dest.route(mode).map(route -> Found.of(stored(route, dest, mode))).orElseGet(() -> noRoute(dest, mode));
        }
        return switch (mode) {
            case TRAIN -> train(origin, dest);
            case CAB -> cab(origin, dest);
            case BUS -> bus(origin, dest);
            case FLIGHT -> flight(origin, dest);
        };
    }

    /** The ways of travelling there are from a city, for the form. */
    public List<TravelMode> modes(City city, Destination dest) {
        Origin origin = new Origin(city.name(), null, city, places.stateOf(city), mainStation(city), Map.of(), false, null, null, null);
        return Arrays.stream(TravelMode.values()).filter(m -> find(origin, dest, m).leg() != null).toList();
    }

    /** The city's main station, or null where there are no trains. */
    Station mainStation(City city) {
        return city.station() == null ? null : station(city.station());
    }

    GeoPoint centre(City city) {
        Places.CityFacts facts = places.cities().get(city.key());
        return facts != null && facts.centre() != null ? facts.centre() : station(city.station()).location();
    }

    /** Extra hours on the way to a station or airport that isn't in town. */
    static double hoursToHub(int km) {
        return Math.max(0, km - IN_TOWN_KM) / TO_STATION_KMPH;
    }

    /** The airports a trip would use, when flying there is possible at all. */
    public Optional<Leg.Flight> airports(Origin origin, Destination dest) {
        if (origin.isDelhi()) {
            return flightFromDelhi(dest);
        }
        Places.CityFacts city = places.cities().get(origin.city().key());
        Places.DestinationFacts there = places.destinations().get(dest.key());
        if (city == null || there == null || city.airport().equals(there.airport()) || isThere(origin, dest)) {
            return Optional.empty();
        }
        return Optional.of(new Leg.Flight(city.airport(), there.airport()));
    }

    private Optional<Leg.Flight> flightFromDelhi(Destination dest) {
        return dest.route(TravelMode.FLIGHT).map(route -> places.destinations().get(dest.key()))
                .map(there -> new Leg.Flight(Places.DELHI_AIRPORT, there.airportFromDelhi()));
    }

    /** Where a train, bus or flight gets to, and the last stretch from there. From Delhi some flights land closer. */
    public Optional<Places.Arrival> arrival(Destination dest, TravelMode mode) {
        Optional<Places.DestinationFacts> facts = Optional.ofNullable(places.destinations().get(dest.key()));
        Optional<Places.Arrival> fromDelhi = dest.route(mode).filter(r -> r.lastMile() != null).map(r -> new Places.Arrival(r.arrival(), r.lastMile()));
        return switch (mode) {
            case TRAIN -> fromDelhi;
            // Same stand and last stretch as the bus from Delhi; places.json has them for the rest.
            case BUS -> fromDelhi.or(() -> facts.map(Places.DestinationFacts::bus));
            // Some places have their own airport, but only with flights from Delhi: places.json says where others land.
            case FLIGHT -> facts.map(Places.DestinationFacts::fly).or(() -> fromDelhi);
            case CAB -> Optional.empty();
        };
    }

    private Leg stored(Route r, Destination dest, TravelMode mode) {
        if (mode == TravelMode.CAB) {
            return new Leg(null, null, dest.name(), r.hours(), null, null, r.km(), false, 0, null, true);
        }
        Hub hub = catalog.findHub(r.hub()).orElseThrow(() -> new IllegalStateException("Catalog has no hub " + r.hub()));
        if (mode == TravelMode.TRAIN) {
            boolean known = r.railKm() != null;
            int km = known ? r.railKm() : railKm(new ArrayList<>(List.of(hub.location())), wayOut(r.station()));
            return new Leg(hub.key(), hub.name(), r.arrival(), r.hours(), null, r.lastMile(), km, !known, 0, null, true);
        }
        Leg.Flight flight = mode == TravelMode.FLIGHT ? flightFromDelhi(dest).orElse(null) : null;
        return new Leg(hub.key(), hub.name(), r.arrival(), r.hours(), r.fares(), r.lastMile(), 0, false, 0, flight, true);
    }

    private Found train(Origin origin, Destination dest) {
        Optional<Route> route = dest.route(TravelMode.TRAIN);
        if (route.isEmpty()) {
            return noRoute(dest, TravelMode.TRAIN);
        }
        Station home = origin.homeStation();
        if (home == null) {
            return Found.none("There are no trains from " + origin.city().name());
        }
        int km = railKm(wayOut(home.code()), wayOut(route.get().station()));
        if (km < TravelOptionCalculator.MIN_TRAIN_KM) {
            return Found.none("You're already close to " + route.get().arrival() + ": no train needed");
        }
        return Found.of(new Leg(home.code(), home.name(), route.get().arrival(), toHalf(km / AVG_TRAIN_KMPH), null, route.get().lastMile(),
                km, true, 0, null, false));
    }

    private Found cab(Origin origin, Destination dest) {
        Optional<Integer> km = roadKm(origin, dest);
        if (km.isEmpty()) {
            return noRoute(dest, TravelMode.CAB);
        }
        if (km.get() > FARTHEST_CAB_KM) {
            return tooFar(km.get());
        }
        return Found.of(new Leg(null, null, dest.name(), roadHours(km.get(), dest), null, null, km.get(), true, 0, null, false));
    }

    private Found bus(Origin origin, Destination dest) {
        Optional<Integer> km = roadKm(origin, dest);
        if (km.isEmpty()) {
            return noRoute(dest, TravelMode.BUS);
        }
        if (km.get() > FARTHEST_BUS_KM) {
            return tooFar(km.get());
        }
        Places.Arrival to = arrival(dest, TravelMode.BUS).orElse(null);
        if (to == null) {
            return noRoute(dest, TravelMode.BUS);
        }
        int byBus = km.get() - to.lastMile().km();
        if (byBus < SHORTEST_BUS_KM) {
            return Found.none("Too close for a long-distance bus");
        }
        double hours = Math.max(1, roadHours(km.get(), dest) * BUS_SLOWER - to.lastMile().hours());
        return Found.of(new Leg(BUS_STAND, origin.city().name() + " bus stand", to.arrival(), toHalf(hours), busFares(byBus), to.lastMile(),
                byBus, true, 0, null, false));
    }

    private Found flight(Origin origin, Destination dest) {
        Places.CityFacts city = places.cities().get(origin.city().key());
        Places.DestinationFacts there = places.destinations().get(dest.key());
        if (city == null || there == null) {
            return noRoute(dest, TravelMode.FLIGHT);
        }
        Places.Arrival to = arrival(dest, TravelMode.FLIGHT).orElse(null);
        Optional<Leg.Flight> airports = airports(origin, dest);
        if (airports.isEmpty() || to == null) {
            return Found.none("Too close to fly");
        }
        int driving = city.airportKm() + to.lastMile().km();
        if (roadKm(origin, dest).filter(km -> driving > MOST_DRIVING_TO_FLY * km).isPresent()) {
            return Found.none("Too close to fly");
        }
        UsualFlight usual = usualFlights.find(airports.get().from(), airports.get().to());
        if (usual.stops() > 0 && roadKm(origin, dest).filter(km -> km < SHORTEST_FLIGHT_WITH_STOP_KM).isPresent()) {
            return Found.none("Too close to fly: there's no direct flight");
        }
        double doorToDoor = TravelOptionCalculator.HUB_BUFFER_HOURS + hoursToHub(city.airportKm()) + usual.hours() + to.lastMile().hours();
        Leg cab = cab(origin, dest).leg();
        if (cab != null && cab.hours() <= doorToDoor) {
            return Found.none("Too close to fly: it's quicker by road");
        }
        Places.Airport from = places.airports().get(airports.get().from());
        return Found.of(new Leg(airports.get().from(), from.name(), to.arrival(), usual.hours(), flightFares(usual.fare()), to.lastMile(),
                0, usual.estimated(), usual.stops(), airports.get(), false));
    }

    /** Fares by distance, fitted to the hand-checked buses from Delhi. There's none above Volvo sleeper. */
    static Map<String, Integer> busFares(int km) {
        double standard = 250 + 1.9 * km;
        Map<String, Integer> fares = new LinkedHashMap<>();
        fares.put("budget", toTens(standard * 0.62));
        fares.put("standard", toTens(standard));
        fares.put("luxury", toTens(standard * 1.3));
        fares.put("premium", null);
        return fares;
    }

    /** Dearer seats against the cheapest one, as on the hand-checked flights from Delhi. */
    static Map<String, Integer> flightFares(int cheapest) {
        Map<String, Integer> fares = new LinkedHashMap<>();
        fares.put("budget", cheapest);
        fares.put("standard", toHundreds(cheapest * 1.18));
        fares.put("luxury", toHundreds(cheapest * 1.6));
        fares.put("premium", toHundreds(cheapest * 3.4));
        return fares;
    }

    private double roadHours(int km, Destination dest) {
        return toHalf(km / AVG_CAB_KMPH + places.destinations().get(dest.key()).hillHours());
    }

    private boolean isThere(Origin origin, Destination dest) {
        if (origin.isDelhi()) {
            return dest.delhiItself();
        }
        Places.DestinationFacts there = places.destinations().get(dest.key());
        if (there != null && !there.byRoad()) { // islands: a straight line is all there is to go by
            return distances.straightLineKm(origin.here() != null ? origin.here() : centre(origin.city()), there.location()) < ALREADY_THERE_KM;
        }
        return roadKm(origin, dest).filter(km -> km < ALREADY_THERE_KM).isPresent();
    }

    /** Real road km from the city, corrected for where in it (or how far from it) the traveller is. Empty when roads aren't a way there. */
    private Optional<Integer> roadKm(Origin origin, Destination dest) {
        Places.CityFacts city = places.cities().get(origin.city().key());
        Places.DestinationFacts there = places.destinations().get(dest.key());
        if (city == null || there == null || !there.byRoad() || city.roadKm().get(dest.key()) == null) {
            return Optional.empty();
        }
        if (origin.far() != null) {
            return Optional.ofNullable(origin.far().roadKm().get(dest.key())).map(km -> Math.max(1, km));
        }
        int km = city.roadKm().get(dest.key());
        if (origin.here() != null) {
            km += distances.roadKm(origin.here(), there.location()) - distances.roadKm(centre(origin.city()), there.location());
            km = Math.max(km, (int) Math.round(distances.straightLineKm(origin.here(), there.location())));
        }
        return Optional.of(Math.max(1, km));
    }

    private static Found noRoute(Destination dest, TravelMode mode) {
        return Found.none("No practical " + mode.label().toLowerCase() + " route to " + dest.name());
    }

    private static Found tooFar(int km) {
        return Found.none("Too far by road: about %,d km each way".formatted(Math.round(km / 10.0) * 10));
    }

    /** From a station to the main lines, through the ones that every train there has to pass. */
    private List<GeoPoint> wayOut(String station) {
        List<GeoPoint> way = new ArrayList<>();
        for (String code = station; code != null; code = places.railVia().get(code)) {
            way.add(station(code).location());
        }
        return way;
    }

    /** Two ways out make one trip. What they have in common is left out, up to the station where they part. */
    private int railKm(List<GeoPoint> from, List<GeoPoint> to) {
        while (from.size() > 1 && to.size() > 1 && from.getLast().equals(to.getLast()) && from.get(from.size() - 2).equals(to.get(to.size() - 2))) {
            from.removeLast();
            to.removeLast();
        }
        from.addAll(to.reversed());
        return IntStream.range(1, from.size()).map(i -> distances.railKm(from.get(i - 1), from.get(i))).sum();
    }

    private Station station(String code) {
        return catalog.findStation(code).orElseThrow(() -> new IllegalStateException("Catalog has no station " + code));
    }

    private static double toHalf(double hours) {
        return Math.round(hours * 2) / 2.0;
    }

    private static int toTens(double amount) {
        return (int) Math.round(amount / 10) * 10;
    }

    private static int toHundreds(double amount) {
        return (int) Math.round(amount / 100) * 100;
    }
}
