package dev.vishal.triptally.planner.engine;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.model.City;
import dev.vishal.triptally.catalog.model.GeoPoint;
import dev.vishal.triptally.catalog.model.Hub;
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
 *   <li>city → another city, departing from its main railway station</li>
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

    public OriginResolver(CatalogRepository catalog, DistanceCalculator distances) {
        this.catalog = catalog;
        this.distances = distances;
    }

    public Origin resolve(String zoneKey, String cityKey, Double lat, Double lng) {
        if (lat != null && lng != null) {
            return fromLocation(new GeoPoint(lat, lng));
        }
        if (cityKey != null && !cityKey.isBlank()) {
            City city = catalog.findCity(cityKey).orElseThrow(() -> new UnknownOptionException("city", cityKey));
            return fromCity(city, city.name(), Map.of(), false);
        }
        Zone zone = catalog.findZone(zoneKey).orElseThrow(() -> new UnknownOptionException("zone", zoneKey));
        return new Origin(zone.label(), zone.key(), null, null, zone.distanceKm(), false);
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
        return fromCity(nearest.city(), "Your current location (near " + nearest.city().name() + ")",
                Map.of(nearest.station().code(), distances.roadKm(here, nearest.station().location())), true);
    }

    private Origin inDelhi(GeoPoint here) {
        Map<String, Integer> kmToHub = new LinkedHashMap<>();
        for (Hub hub : catalog.findHubs()) {
            kmToHub.put(hub.key(), distances.roadKm(here, hub.location()));
        }
        Zone nearest = catalog.findZones().stream()
                .min(Comparator.comparingDouble(z -> distances.straightLineKm(here, z.centre())))
                .orElseThrow();
        return new Origin("Your current location (near " + nearest.label() + ")", nearest.key(), null, null, kmToHub, true);
    }

    private Origin fromCity(City city, String label, Map<String, Integer> kmToStation, boolean fromLocation) {
        return new Origin(label, null, city, mainStation(city), kmToStation, fromLocation);
    }

    private Station mainStation(City city) {
        return catalog.findStation(city.station())
                .orElseThrow(() -> new IllegalStateException("Catalog has no station " + city.station()));
    }
}
