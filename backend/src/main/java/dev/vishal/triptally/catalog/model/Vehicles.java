package dev.vishal.triptally.catalog.model;

import java.util.List;

/** Rate cards for the three kinds of car hire the planner uses. */
public record Vehicles(List<CityVehicle> city, List<OutstationVehicle> outstation, List<DayVehicle> localDay) {

    /** City transfer priced per km, with a minimum fare (home → station, station → hill town). */
    public record CityVehicle(String label, int capacity, int perKm, int minFare) {
    }

    /** One-way outstation drop (Delhi → destination), plus a driver allowance. */
    public record OutstationVehicle(String label, int capacity, int perKm, int allowance) {
    }

    /** Full-day sightseeing cab with driver. */
    public record DayVehicle(String label, int capacity, int perDay) {
    }
}
