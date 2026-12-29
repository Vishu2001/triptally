package dev.vishal.triptally.catalog.validation;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.model.Catalog;
import dev.vishal.triptally.catalog.model.ComfortTier;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.Hub;
import dev.vishal.triptally.catalog.model.PlaceIdea;
import dev.vishal.triptally.catalog.model.Route;
import dev.vishal.triptally.catalog.model.SightDay;
import dev.vishal.triptally.catalog.model.Station;
import dev.vishal.triptally.catalog.model.TrainFareTable;
import dev.vishal.triptally.catalog.model.Vehicles;
import dev.vishal.triptally.common.exception.InvalidCatalogException;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

/**
 * Turns catalog JSON into a {@link Catalog} and checks that it can be planned with: every
 * destination has a hotel rate for every travel style, fares aren't negative, routes start at a
 * known station, and so on. A bad edit is refused with a list of problems instead of breaking
 * live plans.
 */
@Component
public class CatalogReader {

    private final JsonMapper json;

    public CatalogReader(JsonMapper json) {
        this.json = json;
    }

    public Catalog read(String document) {
        Catalog catalog;
        try {
            catalog = json.readValue(document, Catalog.class);
        } catch (JacksonException e) {
            throw new InvalidCatalogException(List.of("Not a readable catalog: " + e.getOriginalMessage()));
        }
        List<String> problems = new ArrayList<>();
        try {
            check(catalog, problems);
        } catch (NullPointerException e) {
            problems.add("A required part of the catalog is missing");
        }
        if (!problems.isEmpty()) {
            throw new InvalidCatalogException(problems);
        }
        return catalog;
    }

    private static void check(Catalog c, List<String> problems) {
        Problems p = new Problems(problems);
        p.require(c.tiers() != null && !c.tiers().isEmpty(), "There are no travel styles (tiers)");
        p.require(c.destinations() != null && !c.destinations().isEmpty(), "There are no destinations");
        p.require(c.zones() != null && !c.zones().isEmpty(), "There are no Delhi NCR zones");
        if (!problems.isEmpty()) {
            return;
        }
        p.unique("zone", c.zones(), z -> z.key());
        p.unique("hub", c.hubs(), Hub::key);
        p.unique("tier", c.tiers(), ComfortTier::key);
        p.unique("destination", c.destinations(), Destination::key);
        p.unique("city", c.cities(), city -> city.key());
        p.unique("station", c.stations(), Station::code);
        p.require(c.metroFarePerPerson() >= 0, "Metro fare can't be negative");

        Set<String> hubs = keys(c.hubs(), Hub::key);
        Set<String> stations = keys(c.stations(), Station::code);
        for (ComfortTier t : c.tiers()) {
            String at = "Travel style " + t.key();
            p.require(t.foodPerDay() > 0, at + ": food per day must be above 0");
            p.require(t.travelMeal() >= 0, at + ": travel meal can't be negative");
            p.require(t.cabMultiplier() > 0 && t.feeMultiplier() > 0, at + ": multipliers must be above 0");
            p.require(c.trainFares().classes().containsKey(t.trainClassCode()),
                    at + ": no train fares for class " + t.trainClassCode());
        }
        for (Destination d : c.destinations()) {
            String at = d.name() == null ? d.key() : d.name();
            p.require(d.minDays() >= 1 && d.idealDays() >= d.minDays(), at + ": ideal days must be at least the minimum");
            p.require(d.foodMultiplier() > 0, at + ": food multiplier must be above 0");
            for (ComfortTier t : c.tiers()) {
                Integer rate = d.hotelPerNight().get(t.key());
                p.require(rate != null && rate > 0, at + ": hotel per night for " + t.label() + " must be above 0");
            }
            for (Map.Entry<String, Route> r : d.routes().entrySet()) {
                Route route = r.getValue();
                String way = at + " by " + r.getKey();
                p.require(route.hours() > 0, way + ": hours must be above 0");
                p.require(route.hub() == null || hubs.contains(route.hub()), way + ": unknown departure point " + route.hub());
                p.require(route.station() == null || stations.contains(route.station()), way + ": unknown station " + route.station());
                if (route.fares() != null) {
                    route.fares().forEach((tier, fare) ->
                            p.require(fare == null || fare > 0, way + ": fare for " + tier + " must be above 0 (or empty if not offered)"));
                }
                if (route.lastMile() != null) {
                    p.require(route.lastMile().sharedFarePerPerson() >= 0, way + ": last-mile fare can't be negative");
                }
            }
            var local = d.localBudget();
            p.require(local != null && (positive(local.perPerson()) || positive(local.perDay())),
                    at + ": local travel needs a price per person or per day");
            for (SightDay s : d.sights()) {
                p.require(s.feePerPerson() >= 0, at + ": " + s.title() + " fee can't be negative");
            }
            p.require(d.closedMonths().stream().allMatch(month -> month >= 1 && month <= 12), at + ": months go from 1 to 12");
            p.require(d.closedMonths().isEmpty() || d.notice() != null, at + ": when it's closed, a notice has to say why");
            for (PlaceIdea idea : d.morePlaces()) {
                p.require(idea.feePerPerson() >= 0, at + ": " + idea.name() + " fee can't be negative");
            }
        }
        Vehicles v = c.vehicles();
        v.city().forEach(x -> p.require(x.capacity() > 0 && x.perKm() > 0, "City vehicle " + x.label() + ": seats and rate must be above 0"));
        v.outstation().forEach(x -> p.require(x.capacity() > 0 && x.perKm() > 0, "Outstation vehicle " + x.label() + ": seats and rate must be above 0"));
        v.localDay().forEach(x -> p.require(x.capacity() > 0 && x.perDay() > 0, "Day vehicle " + x.label() + ": seats and rate must be above 0"));
        for (Map.Entry<String, TrainFareTable.ClassFare> e : c.trainFares().classes().entrySet()) {
            for (TrainFareTable.Band band : e.getValue().bands()) {
                p.require(band.perKm() > 0, "Train class " + e.getKey() + ": rate per km must be above 0");
            }
        }
    }

    private static boolean positive(Integer n) {
        return n != null && n > 0;
    }

    private static <T> Set<String> keys(List<T> items, Function<T, String> key) {
        Set<String> keys = new HashSet<>();
        if (items != null) {
            items.forEach(i -> keys.add(key.apply(i)));
        }
        return keys;
    }

    private record Problems(List<String> list) {

        void require(boolean ok, String problem) {
            if (!ok) {
                list.add(problem);
            }
        }

        <T> void unique(String what, List<T> items, Function<T, String> key) {
            Set<String> seen = new HashSet<>();
            for (T item : items == null ? List.<T>of() : items) {
                String k = key.apply(item);
                require(k != null && !k.isBlank(), "A " + what + " has no key");
                require(k == null || seen.add(k), "Two " + what + "s share the key " + k);
            }
        }
    }
}
