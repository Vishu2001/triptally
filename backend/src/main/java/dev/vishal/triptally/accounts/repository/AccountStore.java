package dev.vishal.triptally.accounts.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import dev.vishal.triptally.accounts.model.Account;
import dev.vishal.triptally.accounts.model.SavedTrip;

/**
 * Accounts, the devices that are signed in, and the trips they planned, in Postgres (tables: V9__accounts.sql, V10__account_email.sql).
 *
 * The devices seen lately are in memory too. An open poll asks for new votes again and again, and the database sleeps when
 * nobody needs it. Right for one server: with several, a device that signs out at one would still be known at another.
 */
@Repository
public class AccountStore {

    /** How long a device stays signed in. The privacy page promises this too. */
    static final int DAYS_SIGNED_IN = 365;
    private static final int IN_MEMORY = 1000;

    private final ConcurrentMap<String, Account> lately = new ConcurrentHashMap<>();
    private final JdbcClient jdbc;

    public AccountStore(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    /** The first time someone comes, this makes their account. After that it brings it up to date. */
    public Account of(String google, String name, String email) {
        Account account = jdbc.sql("""
                        insert into account (id, google, name, email) values (:id, :google, :name, :email)
                        on conflict (google) do update set name = excluded.name, email = coalesce(excluded.email, account.email)
                        returning id, name, email""")
                .param("id", UUID.randomUUID()).param("google", google).param("name", name).param("email", email).query(Account.class).single();
        forget(account.id()); // their other devices get to know it too
        return account;
    }

    public void signIn(String tokenHash, Account account) {
        jdbc.sql("insert into sign_in (token_hash, account_id) values (:token, :account)").param("token", tokenHash).param("account", account.id()).update();
    }

    /** Whose device this is. */
    public Optional<Account> signedIn(String tokenHash) {
        if (lately.size() >= IN_MEMORY) {
            lately.clear();
        }
        return Optional.ofNullable(lately.computeIfAbsent(tokenHash, token -> jdbc.sql("""
                        select account.id, account.name, account.email from sign_in join account on account.id = account_id
                        where token_hash = :token and sign_in.created_at > now() - make_interval(days => :days)""")
                .param("token", token).param("days", DAYS_SIGNED_IN).query(Account.class).optional().orElse(null)));
    }

    public void signOut(String tokenHash) {
        jdbc.sql("delete from sign_in where token_hash = :token").param("token", tokenHash).update();
        lately.remove(tokenHash);
    }

    /** The devices that are signed in to it and its trips go with it. */
    public void delete(UUID account) {
        jdbc.sql("delete from account where id = :id").param("id", account).update();
        forget(account);
    }

    private void forget(UUID account) {
        lately.values().removeIf(known -> known.id().equals(account));
    }

    public int deleteOldSignIns() {
        int deleted = jdbc.sql("delete from sign_in where created_at < now() - make_interval(days => :days)").param("days", DAYS_SIGNED_IN).update();
        lately.clear();
        return deleted;
    }

    /** The latest first. */
    public List<SavedTrip> trips(UUID account) {
        return jdbc.sql("""
                        select place, link, days, mode, per_person, shared, (extract(epoch from planned_at) * 1000)::bigint as at
                        from saved_trip where account_id = :account order by planned_at desc, place""")
                .param("account", account).query(SavedTrip.class).list();
    }

    /** One for each place: the one that was planned last. A device with a wrong clock can't plan in the future. */
    public void save(UUID account, SavedTrip trip) {
        jdbc.sql("""
                        insert into saved_trip (account_id, place, link, days, mode, per_person, shared, planned_at)
                        values (:account, :place, :link, :days, :mode, :perPerson, :shared, least(now(), to_timestamp(:at / 1000.0)))
                        on conflict (account_id, place) do update set link = excluded.link, days = excluded.days, mode = excluded.mode,
                            per_person = excluded.per_person, shared = excluded.shared, planned_at = excluded.planned_at
                        where excluded.planned_at >= saved_trip.planned_at""")
                .param("account", account).param("place", trip.place()).param("link", trip.link()).param("days", trip.days())
                .param("mode", trip.mode()).param("perPerson", trip.perPerson()).param("shared", trip.shared()).param("at", trip.at()).update();
    }

    public void removeTrip(UUID account, String place) {
        jdbc.sql("delete from saved_trip where account_id = :account and place = :place").param("account", account).param("place", place).update();
    }
}
