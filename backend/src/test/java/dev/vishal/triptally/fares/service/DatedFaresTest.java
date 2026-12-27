package dev.vishal.triptally.fares.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicInteger;

import org.junit.jupiter.api.Test;

import dev.vishal.triptally.fares.client.FareSource;
import dev.vishal.triptally.fares.client.FareSourceException;
import dev.vishal.triptally.fares.model.Ticket;
import dev.vishal.triptally.fares.service.DatedFares.ReturnFlight;

class DatedFaresTest {

    private static final LocalDate LEAVING = LocalDate.of(2027, 4, 28);
    private static final LocalDate RETURNING = LocalDate.of(2027, 5, 2);

    private Instant now = Instant.parse("2027-04-01T06:00:00Z");
    private boolean on = true;
    private boolean down;
    private final AtomicInteger calls = new AtomicInteger();

    private final FareSource source = new FareSource() {
        @Override
        public boolean enabled() {
            return on;
        }

        @Override
        public Map<LocalDate, Ticket> cheapestByDay(String from, String to, YearMonth month, boolean directOnly) {
            calls.incrementAndGet();
            if (down) {
                throw new FareSourceException("down");
            }
            if (!directOnly) {
                // Going: a 2-hour layover. Coming back: a night at the airport.
                return from.equals("DEL") ? Map.of(LEAVING, new Ticket(4900, 1, 190, 310)) : Map.of(RETURNING, new Ticket(4100, 1, 190, 900));
            }
            return from.equals("DEL") ? Map.of(LEAVING, new Ticket(6100, 0, 160, 160)) : Map.of(RETURNING, new Ticket(7300, 0, 160, 160));
        }
    };

    private final DatedFares fares = new DatedFares(source, new Clock() {
        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    });

    private static ReturnFlight goa(boolean withStops) {
        return new ReturnFlight("DEL", "GOI", LEAVING, RETURNING, withStops);
    }

    private void refresh() {
        fares.refresh(List.of(goa(false)));
    }

    private Optional<Integer> going(LocalDate day) {
        return fares.on("DEL", "GOI", day).map(Ticket::price);
    }

    @Test
    void offersAStopOnlyWithABearableLayover() {
        fares.refresh(List.of(goa(true)));
        assertThat(fares.oneStopOn("DEL", "GOI", LEAVING).map(Ticket::layoverMinutes)).contains(120);
        assertThat(fares.oneStopOn("GOI", "DEL", RETURNING)).isEmpty();
        assertThat(going(LEAVING)).contains(6100); // the direct fare is still there
    }

    @Test
    void knowsEachDirectionForItsOwnDay() {
        refresh();
        assertThat(going(LEAVING)).contains(6100);
        assertThat(fares.on("GOI", "DEL", RETURNING).map(Ticket::price)).contains(7300);
        assertThat(going(LEAVING.minusDays(1))).isEmpty();
    }

    @Test
    void asksOnceForWhatSeveralTripsNeed() {
        ReturnFlight daysLater = new ReturnFlight("DEL", "GOI", LEAVING.plusDays(1), RETURNING.plusDays(9), false);
        ReturnFlight elsewhere = new ReturnFlight("DEL", "COK", LEAVING, RETURNING, false);
        fares.refresh(List.of(goa(false), daysLater, elsewhere));
        assertThat(calls).hasValue(4); // both directions, for two places
        assertThat(going(LEAVING)).contains(6100);
        assertThat(fares.on("COK", "DEL", RETURNING).map(Ticket::price)).contains(7300);
    }

    @Test
    void asksAgainOnlyAfterAnHour() {
        refresh();
        now = now.plus(Duration.ofMinutes(59));
        refresh();
        assertThat(calls).hasValue(2); // one per direction
        now = now.plus(Duration.ofMinutes(2));
        refresh();
        assertThat(calls).hasValue(4);
    }

    @Test
    void whenTheSourceGoesDownItKeepsWhatItHadForADay() {
        refresh();
        down = true;
        now = now.plus(Duration.ofHours(2));
        refresh();
        assertThat(going(LEAVING)).contains(6100);
        refresh(); // a second visitor doesn't wait for it again
        assertThat(calls).hasValue(4);
        now = now.plus(Duration.ofHours(23));
        assertThat(going(LEAVING)).isEmpty();
    }

    @Test
    void neverAsksWithoutAToken() {
        on = false;
        refresh();
        assertThat(calls).hasValue(0);
        assertThat(going(LEAVING)).isEmpty();
    }
}
