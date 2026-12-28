package dev.vishal.triptally.fares.repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import dev.vishal.triptally.catalog.model.Places.UsualFlight;
import dev.vishal.triptally.fares.model.RouteFare;
import dev.vishal.triptally.planner.model.Leg;

/** The usual fares of the main routes, in Postgres (table: V7__route_fares.sql). */
@Repository
public class RouteFareStore {

    private final JdbcTemplate jdbc;

    public RouteFareStore(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<RouteFare> all() {
        return jdbc.query("select * from route_fare", RouteFareStore::fare);
    }

    /** All in one go: there are hundreds, and the database is far away. */
    public void save(List<RouteFare> fares) {
        jdbc.batchUpdate("""
                insert into route_fare (origin, destination, fare, stops, minutes, checked_on) values (?, ?, ?, ?, ?, ?)
                on conflict (origin, destination)
                do update set fare = excluded.fare, stops = excluded.stops, minutes = excluded.minutes, checked_on = excluded.checked_on""",
                fares.stream().map(f -> new Object[] {f.route().from(), f.route().to(),
                        f.usual() == null ? null : f.usual().fare(), f.usual() == null ? null : f.usual().stops(),
                        f.usual() == null ? null : f.usual().minutes(), f.checkedOn()}).toList());
    }

    private static RouteFare fare(ResultSet rs, int row) throws SQLException {
        Integer fare = rs.getObject("fare", Integer.class);
        return new RouteFare(new Leg.Flight(rs.getString("origin"), rs.getString("destination")),
                fare == null ? null : new UsualFlight(fare, rs.getInt("stops"), rs.getInt("minutes"), false),
                rs.getObject("checked_on", LocalDate.class));
    }
}
