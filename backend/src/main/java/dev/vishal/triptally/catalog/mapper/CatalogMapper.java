package dev.vishal.triptally.catalog.mapper;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.dto.CatalogResponse;
import dev.vishal.triptally.catalog.model.City;
import dev.vishal.triptally.catalog.model.ComfortTier;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.catalog.model.Zone;
import dev.vishal.triptally.planner.engine.LegFinder;

/** Domain catalog → the slim DTO the form needs (no prices leak into the dropdown data). */
@Component
public class CatalogMapper {

    private final LegFinder legs;

    public CatalogMapper(LegFinder legs) {
        this.legs = legs;
    }

    public CatalogResponse toResponse(List<Zone> zones, List<City> cities, List<ComfortTier> tiers, List<Destination> destinations, List<String> vibes,
                                       LocalDate pricesCheckedOn, LocalDate flightFaresCheckedOn) {
        return new CatalogResponse(
                zones.stream().map(z -> new CatalogResponse.Option(z.key(), z.label())).toList(),
                cities.stream().map(c -> new CatalogResponse.CityOption(c.key(), c.name(), modesFrom(c, destinations))).toList(),
                tiers.stream().map(t -> new CatalogResponse.TierOption(t.key(), t.label(), t.hint())).toList(),
                destinations.stream().map(d -> new CatalogResponse.DestinationOption(d.key(), d.name(), d.emoji(), d.idealDays(), d.minDays(), d.recommendedDays(),
                        Arrays.stream(TravelMode.values()).filter(m -> d.route(m).isPresent()).map(TravelMode::key).toList())).toList(),
                vibes,
                pricesCheckedOn,
                flightFaresCheckedOn);
    }

    private Map<String, List<String>> modesFrom(City city, List<Destination> destinations) {
        return destinations.stream().collect(Collectors.toMap(Destination::key,
                d -> legs.modes(city, d).stream().map(TravelMode::key).toList()));
    }
}
