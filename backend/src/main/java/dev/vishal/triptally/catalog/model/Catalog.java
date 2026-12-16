package dev.vishal.triptally.catalog.model;

import java.util.List;

/** Root of catalog.json: everything the planner knows about places, prices and vehicles. */
public record Catalog(
        int metroFarePerPerson,
        ServiceArea serviceArea,
        List<Zone> zones,
        List<Hub> hubs,
        List<City> cities,
        List<Station> stations,
        List<ComfortTier> tiers,
        TrainFareTable trainFares,
        Vehicles vehicles,
        List<String> vibes,
        List<Destination> destinations
) {
}
