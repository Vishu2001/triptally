package dev.vishal.triptally.polls.repository;

import java.sql.Types;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import dev.vishal.triptally.accounts.model.AccountDeleted;
import dev.vishal.triptally.polls.model.Poll;
import dev.vishal.triptally.polls.model.Poll.Vote;
import dev.vishal.triptally.polls.model.PollTrips;
import tools.jackson.databind.json.JsonMapper;

/**
 * Polls and their votes, in Postgres (tables: V8__polls.sql, and V9__accounts.sql for who asked).
 *
 * The ones looked at lately are in memory too. Every open page asks for new votes again and again, and the database sleeps
 * when nobody needs it. Right for one server: with several, each would miss the votes given at another.
 */
@Repository
public class PollStore {

    /** New ones a day. Far more than real visitors make, few enough that a bot can't fill the database. */
    static final int NEW_A_DAY = 500;
    /** The privacy page promises this too. */
    static final int DAYS_KEPT = 90;
    private static final int IN_MEMORY = 300;

    private final ConcurrentMap<String, Poll> lately = new ConcurrentHashMap<>();
    private final JdbcClient jdbc;
    private final JsonMapper json;

    public PollStore(JdbcClient jdbc, JsonMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    /**
     * @param by the account of whoever asks, or null
     * @return empty when today's limit is reached
     */
    public Optional<Poll> add(String id, PollTrips trips, UUID by) {
        int today = jdbc.sql("select count(*) from poll where created_at > now() - interval '1 day'").query(Integer.class).single();
        if (today >= NEW_A_DAY) {
            return Optional.empty();
        }
        jdbc.sql("insert into poll (id, trips, asked_by) values (:id, cast(:trips as jsonb), :by)")
                .param("id", id).param("trips", json.writeValueAsString(trips)).param("by", by, Types.OTHER).update();
        return Optional.of(new Poll(id, trips, List.of()));
    }

    public Optional<Poll> find(String id) {
        if (lately.size() >= IN_MEMORY) {
            lately.clear();
        }
        return Optional.ofNullable(lately.computeIfAbsent(id, this::read));
    }

    /** The latest ones an account started or voted in. */
    public List<Poll> of(UUID account, int most) {
        return jdbc.sql("""
                        select id from poll where asked_by = :account or id in (select poll_id from poll_vote where voter = :account)
                        order by created_at desc limit :most""")
                .param("account", account).param("most", most).query(String.class).list().stream().flatMap(id -> find(id).stream()).toList();
    }

    /**
     * One vote for each voter, and the last one counts. Votes for the same poll wait for each other, so none is missing
     * from what's in memory.
     *
     * @param vote  without a place, it's taken back
     * @param phone the number of the phone it's given on. When that isn't the voter, they have signed in since, and what they
     *              voted before that goes
     */
    public Poll vote(String id, Vote vote, UUID phone) {
        return lately.compute(id, (key, before) -> {
            if (vote.place() == null) {
                jdbc.sql("delete from poll_vote where poll_id = :id and voter = :voter").param("id", id).param("voter", vote.voter()).update();
            } else {
                // Another place moves it to the end of the line, and another spelling of the name doesn't.
                jdbc.sql("""
                                insert into poll_vote (poll_id, voter, name, place) values (:id, :voter, :name, :place)
                                on conflict (poll_id, voter) do update set name = excluded.name, place = excluded.place,
                                    voted_at = case when poll_vote.place = excluded.place then poll_vote.voted_at else now() end""")
                        .param("id", id).param("voter", vote.voter()).param("name", vote.name()).param("place", vote.place()).update();
            }
            if (!phone.equals(vote.voter())) {
                jdbc.sql("delete from poll_vote where poll_id = :id and voter = :phone").param("id", id).param("phone", phone).update();
            }
            return read(id);
        });
    }

    /** Their votes go with the account. The polls they started stay: friends have voted there. */
    @EventListener
    public void forget(AccountDeleted deleted) {
        jdbc.sql("delete from poll_vote where voter = :account").param("account", deleted.account()).update();
        lately.clear();
    }

    /** The votes go with their poll. */
    public int deleteOld() {
        int deleted = jdbc.sql("delete from poll where created_at < now() - make_interval(days => :days)").param("days", DAYS_KEPT).update();
        lately.clear();
        return deleted;
    }

    /** null: there's no such poll. */
    private Poll read(String id) {
        return jdbc.sql("select trips::text from poll where id = :id").param("id", id).query(String.class).optional()
                .map(trips -> new Poll(id, json.readValue(trips, PollTrips.class), readVotes(id))).orElse(null);
    }

    private List<Vote> readVotes(String id) {
        return jdbc.sql("select voter, name, place from poll_vote where poll_id = :id order by voted_at, voter").param("id", id)
                .query((rs, i) -> new Vote(rs.getObject("voter", UUID.class), rs.getString("name"), rs.getString("place"))).list();
    }
}
