package dev.vishal.triptally.planner.engine;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.model.City;
import dev.vishal.triptally.catalog.model.GeoPoint;
import dev.vishal.triptally.catalog.model.Hub;
import dev.vishal.triptally.catalog.model.Places;
import dev.vishal.triptally.catalog.model.ServiceArea;
import dev.vishal.triptally.catalog.model.Station;
import dev.vishal.triptally.catalog.model.Zone;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.common.exception.OutsideServiceAreaException;
import dev.vishal.triptally.common.exception.UnknownOptionException;
import dev.vishal.triptally.planner.model.Origin;

/**
 * Turns the request's starting point into an {@link Origin}:
 * <ul>
 *   <li>zone → a Delhi NCR area, with the hand-checked km table from catalog.json</li>
 *   <li>city → another city: its main railway station, its airport and its bus stand</li>
 *   <li>GPS → inside Delhi NCR: estimated road km to every hub, plus the nearest area for
 *       share links; elsewhere: the nearest city, if one is within {@link #CITY_RADIUS_KM}</li>
 * </ul>
 * GPS wins when several are sent. Coordinates are used for this calculation only: never stored or logged.
 */
@Component
public class OriginResolver {

    /** How far from a city's main station GPS still counts as "in that city". */
    static final double CITY_RADIUS_KM = 75;

    private final CatalogRepository catalog;
    private final DistanceCalculator distances;
    private final Places places;

    public OriginResolver(CatalogRepository catalog, DistanceCalculator distances, Places places) {
        this.catalog = catalog;
        this.distances = distances;
        this.places = places;
    }

    public Origin resolve(String zoneKey, String cityKey, Double lat, Double lng) {
        if (lat != null && lng != null) {
            return fromLocation(new GeoPoint(lat, lng));
        }
        if (cityKey != null && !cityKey.isBlank()) {
            City city = catalog.findCity(cityKey).orElseThrow(() -> new UnknownOptionException("city", cityKey));
            return fromCity(city, null);
        }
        Zone zone = catalog.findZone(zoneKey).orElseThrow(() -> new UnknownOptionException("zone", zoneKey));
        return new Origin(zone.label(), zone.key(), null, null, zone.distanceKm(), false, null);
    }

    private Origin fromLocation(GeoPoint here) {
        ServiceArea area = catalog.serviceArea();
        if (distances.straightLineKm(here, area.centre()) <= area.radiusKm()) {
            return inDelhi(here);
        }
        record Nearby(City city, Station station, double km) {
        }
        Nearby nearest = catalog.findCities().stream()
                .map(c -> {
                    Station s = mainStation(c);
                    return new Nearby(c, s, distances.straightLineKm(here, s.location()));
                })
                .min(Comparator.comparingDouble(Nearby::km))
                .orElseThrow();
        if (nearest.km() > CITY_RADIUS_KM) {
            throw new OutsideServiceAreaException(nearest.city().name(), Math.round(nearest.km()));
        }
        return fromCity(nearest.city(), here);
    }

    private Origin inDelhi(GeoPoint here) {
        Map<String, Integer> kmToHub = new LinkedHashMap<>();
        for (Hub hub : catalog.findHubs()) {
            kmToHub.put(hub.key(), distances.roadKm(here, hub.location()));
        }
        Zone nearest = catalog.findZones().stream()
                .min(Comparator.comparingDouble(z -> distances.straightLineKm(here, z.centre())))
                .orElseThrow();
        return new Origin("Your current location (near " + nearest.label() + ")", nearest.key(), null, null, kmToHub, true, here);
    }

    /** @param here the GPS point, or null when the city was picked from the list */
    private Origin fromCity(City city, GeoPoint here) {
        Station station = mainStation(city);
        Map<String, Integer> kmToHub = new LinkedHashMap<>();
        Places.CityFacts facts = places.cities().get(city.key());
        if (facts != null) {
            GeoPoint airport = places.airports().get(facts.airport()).location();
            kmToHub.put(facts.airport(), here == null ? facts.airportKm() : distances.roadKm(here, airport));
        }
        if (here == null) {
            return new Origin(city.name(), null, city, station, kmToHub, false, null);
        }
        kmToHub.put(station.code(), distances.roadKm(here, station.location()));
        // Bus stands aren't listed one by one: they're in the middle of the city, like the station.
        kmToHub.put(LegFinder.BUS_STAND, distances.roadKm(here, station.location()));
        return new Origin("Your current location (near " + city.name() + ")", null, city, station, kmToHub, true, here);
    }

    private Station mainStation(City city) {
        return catalog.findStation(city.station())
                .orElseThrow(() -> new IllegalStateException("Catalog has no station " + city.station()));
    }
}
