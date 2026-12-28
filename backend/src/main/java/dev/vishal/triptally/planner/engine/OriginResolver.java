package dev.vishal.triptally.planner.engine;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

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
 *   <li>a point on the map (GPS, or any smaller town) → inside Delhi NCR: estimated road km to every hub,
 *       plus the nearest area for share links; elsewhere: the stations and airport of the nearest city,
 *       if one is within {@link #CITY_RADIUS_KM}, and the way there</li>
 * </ul>
 * The point wins when several are sent. Coordinates are used for this calculation only: never stored or logged.
 */
@Component
public class OriginResolver {

    /** People travel this far (in a straight line) to a station or an airport. It covers India, apart from Lakshadweep. */
    static final double CITY_RADIUS_KM = 200;
    /** Places this close to a far town share its roads. */
    static final double FAR_TOWN_RADIUS_KM = 12;

    private final CatalogRepository catalog;
    private final DistanceCalculator distances;
    private final Places places;
    private final LegFinder legs;

    public OriginResolver(CatalogRepository catalog, DistanceCalculator distances, Places places, LegFinder legs) {
        this.catalog = catalog;
        this.distances = distances;
        this.places = places;
        this.legs = legs;
    }

    /** A city, or a Delhi area, by its key alone. */
    public Origin resolve(String key) {
        return catalog.findZone(key).isPresent() ? resolve(key, null, null, null, null, null) : resolve(null, key, null, null, null, null);
    }

    /**
     * @param town name of the town at lat/lng when it was picked from the list; null when that's where the traveller is
     * @param near name of the town nearest to the traveller, or null
     */
    public Origin resolve(String zoneKey, String cityKey, Double lat, Double lng, String town, String near) {
        if (lat != null && lng != null) {
            return fromPoint(new GeoPoint(lat, lng), blankToNull(town), blankToNull(near));
        }
        if (cityKey != null && !cityKey.isBlank()) {
            City city = catalog.findCity(cityKey).orElseThrow(() -> new UnknownOptionException("city", cityKey));
            return fromCity(city, null, null, null);
        }
        Zone zone = catalog.findZone(zoneKey).orElseThrow(() -> new UnknownOptionException("zone", zoneKey));
        return new Origin(zone.label(), zone.key(), null, null, null, zone.distanceKm(), false, null, null, null);
    }

    private Origin fromPoint(GeoPoint here, String town, String near) {
        ServiceArea area = catalog.serviceArea();
        if (distances.straightLineKm(here, area.centre()) <= area.radiusKm()) {
            return inDelhi(here, town, near);
        }
        Optional<Places.FarTown> far = places.farTowns().stream()
                .filter(t -> distances.straightLineKm(here, t.location()) < FAR_TOWN_RADIUS_KM)
                .min(Comparator.comparingDouble(t -> distances.straightLineKm(here, t.location())));
        if (far.isPresent()) {
            return fromFarTown(far.get(), here, town, near);
        }
        record Nearby(City city, double km) {
        }
        Nearby nearest = catalog.findCities().stream()
                .map(c -> new Nearby(c, distances.straightLineKm(here, legs.centre(c))))
                .min(Comparator.comparingDouble(Nearby::km))
                .orElseThrow();
        if (nearest.km() > CITY_RADIUS_KM) {
            throw new OutsideServiceAreaException(nearest.city().name(), Math.round(nearest.km()));
        }
        return fromCity(nearest.city(), here, town, near);
    }

    private Origin inDelhi(GeoPoint here, String town, String near) {
        Map<String, Integer> kmToHub = new LinkedHashMap<>();
        for (Hub hub : catalog.findHubs()) {
            kmToHub.put(hub.key(), distances.roadKm(here, hub.location()));
        }
        Zone nearest = catalog.findZones().stream()
                .min(Comparator.comparingDouble(z -> distances.straightLineKm(here, z.centre())))
                .orElseThrow();
        return new Origin(label(town, near, nearest.label()), nearest.key(), null, null, null, kmToHub, town == null, here, town, null);
    }

    /** @param here the GPS point or town, or null when the city itself was picked from the list */
    private Origin fromCity(City city, GeoPoint here, String town, String near) {
        Station station = legs.mainStation(city);
        Map<String, Integer> kmToHub = new LinkedHashMap<>();
        Places.CityFacts facts = places.cities().get(city.key());
        if (facts != null) {
            GeoPoint airport = places.airports().get(facts.airport()).location();
            kmToHub.put(facts.airport(), here == null ? facts.airportKm() : distances.roadKm(here, airport));
        }
        if (here == null) {
            if (station != null && facts != null && facts.stationKm() != null) {
                kmToHub.put(station.code(), facts.stationKm());
            }
            return new Origin(city.name(), null, city, places.stateOf(city), station, kmToHub, false, null, null, null);
        }
        if (station != null) {
            kmToHub.put(station.code(), distances.roadKm(here, station.location()));
        }
        // Bus stands aren't listed one by one: they're in the middle of the city.
        kmToHub.put(LegFinder.BUS_STAND, distances.roadKm(here, legs.centre(city)));
        return new Origin(label(town, near, city.name()), null, city, places.stateOf(city), station, kmToHub, town == null, here, town, null);
    }

    /** A town far from everything by road, which the map alone doesn't tell. */
    private Origin fromFarTown(Places.FarTown far, GeoPoint here, String town, String near) {
        City city = catalog.findCity(far.city()).orElseThrow(() -> new UnknownOptionException("city", far.city()));
        Places.CityFacts facts = places.cities().get(city.key());
        Station station = legs.mainStation(city);
        Map<String, Integer> kmToHub = new LinkedHashMap<>();
        kmToHub.put(facts.airport(), far.cityKm() + facts.airportKm());
        kmToHub.put(LegFinder.BUS_STAND, far.cityKm());
        if (station != null) {
            kmToHub.put(station.code(), far.cityKm() + (facts.stationKm() == null ? 0 : facts.stationKm()));
        }
        return new Origin(label(town, near, city.name()), null, city, places.stateOf(city), station, kmToHub, town == null, here, town, far);
    }

    private static String label(String town, String near, String nearest) {
        return town != null ? town : "Your current location (near " + (near != null ? near : nearest) + ")";
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.strip();
    }
}
