package dev.vishal.triptally.planner.engine;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;

import dev.vishal.triptally.TestcontainersConfiguration;
import dev.vishal.triptally.catalog.model.ComfortTier;
import dev.vishal.triptally.catalog.model.Destination;
import dev.vishal.triptally.catalog.model.Places;
import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.planner.engine.NightsThere.Trip;
import dev.vishal.triptally.planner.model.Origin;

/** Shares the HTTP tests' app: the whole engine is needed. */
@SpringBootTest
@Import(TestcontainersConfiguration.class)
@AutoConfigureMockMvc
class NightsThereTest {

    @Autowired
    NightsThere nightsThere;
    @Autowired
    OriginResolver origins;
    @Autowired
    CatalogRepository catalog;
    @Autowired
    Places places;

    private Destination dest(String key) {
        return catalog.findDestination(key).orElseThrow();
    }

    private ComfortTier comfort() {
        return catalog.findTier("standard").orElseThrow();
    }

    private Optional<Trip> byLand(String city, String dest, int nights) {
        return nightsThere.byLand(origins.resolve(city), dest(dest), comfort(), 4, nights);
    }

    /** From near or far, by whatever they come: they sleep there as many nights as they asked for, and nobody is hurried. */
    @Test
    void everyTripHasExactlyTheNightsAskedFor() {
        for (String city : places.bigCities()) {
            Origin origin = origins.resolve(city);
            for (Destination dest : catalog.findDestinations()) {
                for (int nights : List.of(2, 3, 5)) {
                    List<Trip> trips = Stream.of(nightsThere.byLand(origin, dest, comfort(), 4, nights), nightsThere.byAir(origin, dest, comfort(), 4, nights))
                            .flatMap(Optional::stream).toList();
                    assertThat(trips).as(dest.key() + " from " + city).allSatisfy(trip -> {
                        assertThat(trip.way().nights()).isEqualTo(nights);
                        assertThat(trip.way().rushed()).isFalse();
                    });
                }
            }
        }
    }

    @Test
    void aNightOnTheTrainAddsDaysToTheTrip() {
        Trip near = byLand("pune", "lonavala", 2).orElseThrow();
        assertThat(near.query().days()).isEqualTo(3);
        Trip far = byLand("mumbai", "goa", 2).orElseThrow(); // leaves one evening, back home on a morning
        assertThat(far.way().overnight()).isTrue();
        assertThat(far.query().days()).isEqualTo(5);
    }

    @Test
    void nobodySpendsTwoNightsOnTheWayOrDrivesThroughOne() {
        assertThat(byLand("guwahati", "varkala", 3)).isEmpty(); // days by train
        assertThat(byLand("chennai", "andaman", 3)).isEmpty(); // no train, bus or road
        for (String city : places.bigCities()) {
            for (Destination dest : catalog.findDestinations()) {
                nightsThere.byLand(origins.resolve(city), dest, comfort(), 4, 3).ifPresent(trip -> {
                    assertThat(trip.way().mode() == TravelMode.CAB && trip.way().overnight()).as(dest.key() + " from " + city).isFalse();
                    assertThat(trip.way().hoursOneWay()).as(dest.key() + " from " + city).isLessThanOrEqualTo(36);
                });
            }
        }
    }

    @Test
    void theCheapestIsTheCheaperOfTheTwo() {
        Origin mumbai = origins.resolve("mumbai");
        int land = byLand("mumbai", "goa", 4).orElseThrow().perPerson();
        int air = nightsThere.byAir(mumbai, dest("goa"), comfort(), 4, 4).orElseThrow().perPerson();
        assertThat(nightsThere.cheapest(mumbai, dest("goa"), comfort(), 4, 4)).hasValueSatisfying(trip -> assertThat(trip.perPerson()).isEqualTo(Math.min(land, air)));
        // Only by air: that one, then.
        assertThat(nightsThere.cheapest(origins.resolve("chennai"), dest("andaman"), comfort(), 4, 4)).hasValueSatisfying(trip ->
                assertThat(trip.way().mode()).isEqualTo(TravelMode.FLIGHT));
    }
}
