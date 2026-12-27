package dev.vishal.triptally.planner.engine;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.time.Month;
import java.util.List;
import java.util.function.BiConsumer;
import java.util.stream.Stream;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;

import dev.vishal.triptally.TestcontainersConfiguration;
import dev.vishal.triptally.catalog.model.TravelMode;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.planner.model.LongWeekend;
import dev.vishal.triptally.planner.model.Origin;
import dev.vishal.triptally.planner.model.Party;
import dev.vishal.triptally.planner.model.TripIdea;

/** What a suggested trip must be, wherever it starts. Shares the HTTP tests' app: the whole engine is needed. */
@SpringBootTest
@Import(TestcontainersConfiguration.class)
@AutoConfigureMockMvc
class WeekendTripsTest {

    private static final LocalDate TODAY = LocalDate.of(2026, 12, 27);
    private static final List<String> CITIES = List.of("mumbai", "bengaluru", "kolkata", "chennai", "kochi", "guwahati", "bhubaneswar", "srinagar");

    @Autowired
    WeekendTrips trips;
    @Autowired
    LongWeekends longWeekends;
    @Autowired
    OriginResolver origins;
    @Autowired
    CatalogRepository catalog;

    private List<List<TripIdea>> pick(Origin origin, LocalDate today, List<LongWeekend> weekends) {
        return trips.pick(origin, catalog.findTier("standard").orElseThrow(), Party.of(4, null, null, null), today, weekends);
    }

    private Origin delhi() {
        return origins.resolve("central", null, null, null, null, null);
    }

    /** Every weekend with its trips, from Delhi and from cities in every corner of the country. */
    private void eachWeekend(BiConsumer<LongWeekend, List<TripIdea>> check) {
        Stream.concat(Stream.of(delhi()), CITIES.stream().map(city -> origins.resolve(null, city, null, null, null, null))).forEach(origin -> {
            LongWeekends.Year year = longWeekends.in(origin.state());
            for (List<LongWeekend> weekends : List.of(year.weekends(), year.breaks())) {
                List<List<TripIdea>> found = pick(origin, TODAY, weekends);
                for (int i = 0; i < weekends.size(); i++) {
                    check.accept(weekends.get(i), found.get(i));
                }
            }
        });
    }

    @Test
    void fitsTheDaysOffAndLeavesTheEveningBeforeOnlyByNight() {
        eachWeekend((weekend, ideas) -> assertThat(ideas).allSatisfy(idea -> {
            assertThat(idea.start()).isEqualTo(idea.way().overnight() ? weekend.from().minusDays(1) : weekend.from());
            assertThat(idea.start().plusDays(idea.days() - 1)).isBeforeOrEqualTo(weekend.to());
            assertThat(idea.days()).isGreaterThanOrEqualTo(idea.destination().minDays());
            assertThat(idea.way().rushed()).isFalse();
        }));
    }

    @Test
    void nobodyDrivesThroughTheNightOrFliesAllDay() {
        eachWeekend((weekend, ideas) -> assertThat(ideas).allSatisfy(idea -> {
            assertThat(idea.way().overnight() && (idea.way().mode() == TravelMode.CAB || idea.way().mode() == TravelMode.FLIGHT)).isFalse();
            assertThat(idea.way().overnight() || idea.way().hoursOneWay() <= 10).isTrue();
        }));
    }

    @Test
    void outOfSeasonOnlyTheSeaAndInTheRainsNeverTheHills() {
        eachWeekend((weekend, ideas) -> {
            assertThat(ideas).extracting(TripIdea::offSeason).isSorted(); // those in season first
            boolean rains = weekend.from().getMonthValue() >= 7 && weekend.from().getMonthValue() <= 9;
            assertThat(ideas).filteredOn(TripIdea::offSeason).extracting(idea -> idea.destination().vibes())
                    .allMatch(vibes -> vibes.contains("beach") || rains && !vibes.contains("mountains"));
        });
    }

    @Test
    void showsAFewDifferentPlacesAndOneBigTripAtMost() {
        eachWeekend((weekend, ideas) -> {
            assertThat(ideas).hasSizeLessThanOrEqualTo(4).extracting(idea -> idea.destination().key()).doesNotHaveDuplicates();
            assertThat(ideas).filteredOn(idea -> idea.way().mode() == TravelMode.FLIGHT).hasSizeLessThanOrEqualTo(weekend.days() >= 4 ? 1 : 0);
        });
    }

    @Test
    void theNextWeekendHasOtherPlaces() {
        List<List<TripIdea>> found = pick(delhi(), TODAY, longWeekends.in("India").weekends());
        assertThat(found).allSatisfy(ideas -> assertThat(ideas).hasSize(4));
        for (int i = 1; i < found.size(); i++) {
            List<String> before = found.get(i - 1).stream().map(idea -> idea.destination().key()).toList();
            assertThat(found.get(i)).filteredOn(idea -> before.contains(idea.destination().key())).hasSizeLessThanOrEqualTo(2);
        }
        assertThat(found.stream().flatMap(List::stream).map(idea -> idea.destination().key()).distinct()).hasSizeGreaterThanOrEqualTo(12);
    }

    @Test
    void theDesertInJanuaryAndTheHillsInMay() {
        List<LongWeekend> weekends = longWeekends.in("India").weekends();
        assertThat(pick(delhi(), TODAY, weekends.subList(0, 1)).getFirst()).extracting(idea -> idea.destination().key()).contains("jaisalmer");
        List<LongWeekend> may = weekends.stream().filter(w -> w.from().getMonth() == Month.MAY).toList();
        assertThat(may).hasSize(2);
        assertThat(pick(delhi(), TODAY, may).stream().flatMap(List::stream)).hasSize(8).noneMatch(TripIdea::offSeason)
                .filteredOn(idea -> idea.destination().vibes().contains("mountains")).hasSizeGreaterThan(4);
    }

    @Test
    void onTheFirstDayOffTheNightTrainHasLeft() {
        LongWeekend first = longWeekends.in("India").weekends().getFirst();
        assertThat(pick(delhi(), first.from(), List.of(first)).getFirst()).isNotEmpty().allSatisfy(idea -> {
            assertThat(idea.way().overnight()).isFalse();
            assertThat(idea.start()).isEqualTo(first.from());
        });
    }
}
