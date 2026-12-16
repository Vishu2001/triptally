package dev.vishal.triptally.places.repository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Locale;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import dev.vishal.triptally.places.model.PlaceRequest;

/** Requested places, in Postgres (table: V3__place_requests.sql). */
@Repository
public class PlaceRequestStore {

    /** New names a day. Far more than real visitors ask for, few enough that a bot can't fill the database. */
    static final int NEW_A_DAY = 200;

    private final JdbcClient jdbc;

    public PlaceRequestStore(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    /** Counts one more wish for this place. False when today's limit for new names is reached. */
    public boolean add(String name) {
        String key = name.toLowerCase(Locale.ROOT);
        if (jdbc.sql("update place_request set times = times + 1, last_asked = now() where place_key = :key").param("key", key).update() == 1) {
            return true;
        }
        int today = jdbc.sql("select count(*) from place_request where first_asked > now() - interval '1 day'").query(Integer.class).single();
        if (today >= NEW_A_DAY) {
            return false;
        }
        jdbc.sql("insert into place_request (place_key, name) values (:key, :name)"
                        + " on conflict (place_key) do update set times = place_request.times + 1, last_asked = now()")
                .param("key", key).param("name", name).update();
        return true;
    }

    /** Most wanted first. */
    public List<PlaceRequest> list() {
        return jdbc.sql("select * from place_request order by times desc, last_asked desc limit 100")
                .query((rs, i) -> new PlaceRequest(rs.getString("place_key"), rs.getString("name"), rs.getInt("times"),
                        rs.getObject("last_asked", OffsetDateTime.class).toInstant()))
                .list();
    }

    public void remove(String key) {
        jdbc.sql("delete from place_request where place_key = :key").param("key", key).update();
    }
}
