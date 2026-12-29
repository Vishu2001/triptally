package dev.vishal.triptally.catalog.mapper;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.dto.CatalogResponse;
import dev.vishal.triptally.catalog.model.City;
import dev.vishal.triptally.catalog.model.ComfortTier;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.catalog.model.Zone;

/** Domain catalog → the slim DTO the form needs (no prices leak into the dropdown data). */
@Component
public class CatalogMapper {

    private final CityModes cityModes;

    public CatalogMapper(CityModes cityModes) {
        this.cityModes = cityModes;
    }

    public CatalogResponse toResponse(List<Zone> zones, List<City> cities, List<ComfortTier> tiers, List<Destination> destinations, List<String> vibes,
                                       LocalDate pricesCheckedOn, LocalDate flightFaresCheckedOn) {
        return new CatalogResponse(
                zones.stream().map(z -> new CatalogResponse.Option(z.key(), z.label())).toList(),
                cityModes.of(cities, destinations),
                tiers.stream().map(t -> new CatalogResponse.TierOption(t.key(), t.label(), t.hint())).toList(),
                destinations.stream().map(d -> new CatalogResponse.DestinationOption(d.key(), d.name(), d.state(), d.emoji(), d.idealDays(), d.minDays(), d.recommendedDays(),
                        Arrays.stream(TravelMode.values()).filter(m -> !d.delhiItself() && d.route(m).isPresent()).map(TravelMode::key).toList())).toList(),
                vibes,
                pricesCheckedOn,
                flightFaresCheckedOn);
    }
}
