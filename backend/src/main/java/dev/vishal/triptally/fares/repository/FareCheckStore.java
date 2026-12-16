package dev.vishal.triptally.fares.repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import dev.vishal.triptally.fares.model.FareCheck;

/** The nightly checks, in Postgres (tables: V2__flight_fare_checks.sql). */
@Repository
public class FareCheckStore {

    private final JdbcClient jdbc;

    public FareCheckStore(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    /** True for the first server to ask on a given night, false for the rest. */
    public boolean claim(LocalDate night) {
        return jdbc.sql("insert into flight_fare_run (night) values (:night) on conflict do nothing")
                .param("night", night).update() == 1;
    }

    /** Nothing could be checked: lets a later try have the night. */
    public void release(LocalDate night) {
        jdbc.sql("delete from flight_fare_run where night = :night").param("night", night).update();
    }

    /** True once per night: that night's fares may go live now. */
    public boolean claimApply(LocalDate night) {
        return jdbc.sql("update flight_fare_run set applied = true where night = :night and not applied")
                .param("night", night).update() == 1;
    }

    public Optional<LocalDate> lastCheckedOn() {
        return jdbc.sql("select checked_on from flight_fare_check order by checked_on desc limit 1").query(LocalDate.class).optional();
    }

    /** A second check on the same day replaces the first. */
    public void save(FareCheck check) {
        jdbc.sql("""
                        insert into flight_fare_check (checked_on, destination, days_seen, fare, status)
                        values (:checkedOn, :destination, :daysSeen, :fare, :status)
                        on conflict (destination, checked_on)
                        do update set days_seen = excluded.days_seen, fare = excluded.fare, status = excluded.status""")
                .param("checkedOn", check.checkedOn())
                .param("destination", check.destination())
                .param("daysSeen", check.daysSeen())
                .param("fare", check.fare())
                .param("status", check.status().name())
                .update();
    }

    /** Usual fares found before this day, newest first. */
    public List<Integer> faresBefore(LocalDate day, String destination, int limit) {
        return jdbc.sql("""
                        select fare from flight_fare_check
                        where destination = :destination and checked_on < :day and fare is not null
                        order by checked_on desc limit :limit""")
                .param("destination", destination).param("day", day).param("limit", limit)
                .query(Integer.class).list();
    }

    /** Each destination's newest check. */
    public List<FareCheck> latest() {
        return jdbc.sql("select distinct on (destination) * from flight_fare_check order by destination, checked_on desc")
                .query(FareCheckStore::check).list();
    }

    private static FareCheck check(ResultSet rs, int row) throws SQLException {
        return new FareCheck(rs.getObject("checked_on", LocalDate.class), rs.getString("destination"),
                rs.getInt("days_seen"), rs.getObject("fare", Integer.class), FareCheck.Status.valueOf(rs.getString("status")));
    }
}
