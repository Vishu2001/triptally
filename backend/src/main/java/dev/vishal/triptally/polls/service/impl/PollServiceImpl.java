package dev.vishal.triptally.polls.service.impl;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;
import java.util.stream.IntStream;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import dev.vishal.triptally.accounts.model.Account;
import dev.vishal.triptally.common.exception.TooManyRequestsException;
import dev.vishal.triptally.common.exception.UnknownOptionException;
import dev.vishal.triptally.planner.dto.PlanRequest;
import dev.vishal.triptally.planner.dto.PlanResponse;
import dev.vishal.triptally.planner.dto.PlanResponse.TravelOptionDto;
import dev.vishal.triptally.planner.dto.TripDay;
import dev.vishal.triptally.planner.model.Party;
import dev.vishal.triptally.planner.service.HourlyAnswers;
import dev.vishal.triptally.planner.service.PlannerService;
import dev.vishal.triptally.polls.dto.NewVote;
import dev.vishal.triptally.polls.dto.PollResponse;
import dev.vishal.triptally.polls.model.Poll;
import dev.vishal.triptally.polls.model.Poll.Vote;
import dev.vishal.triptally.polls.model.PollTrips;
import dev.vishal.triptally.polls.repository.PollStore;
import dev.vishal.triptally.polls.service.PollService;

/** The planner itself prices each trip, so friends vote on what the plan will say. */
@Service
public class PollServiceImpl implements PollService {

    private static final Logger log = LoggerFactory.getLogger(PollServiceImpl.class);

    /** Without the ones that look alike. Ten of them can't be guessed. */
    private static final String LETTERS = "abcdefghijkmnpqrstuvwxyz23456789";
    private static final int ID_LENGTH = 10;
    private static final Pattern ID = Pattern.compile("[" + LETTERS + "]{" + ID_LENGTH + "}");
    /** More friends than go on one trip. */
    static final int MOST_VOTES = 50;
    /** As many as the website lists. */
    private static final int LATEST = 6;

    /**
     * What the trips cost now.
     *
     * @param from    where they start, in words
     * @param problem what's wrong with a trip that can't be made, or null
     */
    private record Priced(String from, List<PollResponse.Trip> trips, String problem) {
    }

    /** Kept for a while: an open page asks for new votes again and again, and the prices stay as they are. */
    private final HourlyAnswers<PollTrips, Priced> prices = new HourlyAnswers<>(this::price);
    private final SecureRandom random = new SecureRandom();
    private final PollStore store;
    private final PlannerService planner;

    public PollServiceImpl(PollStore store, PlannerService planner) {
        this.store = store;
        this.planner = planner;
    }

    @Override
    public PollResponse ask(PollTrips trips, Account by) {
        String problem = prices.to(trips).problem(); // before it's saved. An unknown place or start stops here too
        if (problem != null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, problem);
        }
        return store.add(newId(), trips, by == null ? null : by.id()).map(poll -> toResponse(poll, by))
                .orElseThrow(() -> new TooManyRequestsException("We've had a lot of new polls today. Please try again tomorrow."));
    }

    @Override
    public PollResponse find(String id, Account by) {
        return toResponse(get(id), by);
    }

    @Override
    public List<PollResponse> of(Account account) {
        return store.of(account.id(), LATEST).stream().map(poll -> toResponse(poll, account)).toList();
    }

    @Override
    public PollResponse vote(String id, NewVote vote, Account by) {
        Poll poll = get(id);
        UUID voter = by == null ? vote.voter() : by.id();
        String name = by == null ? vote.name().strip().replaceAll("\\s+", " ") : by.name();
        if (vote.place() != null) {
            if (!poll.trips().has(vote.place())) {
                throw new UnknownOptionException("place", vote.place());
            }
            if (poll.votes().size() >= MOST_VOTES
                    && poll.votes().stream().noneMatch(given -> given.voter().equals(voter) || given.voter().equals(vote.voter()))) {
                throw new TooManyRequestsException("%d friends have voted here, and there's no room for more.".formatted(MOST_VOTES));
            }
        }
        return toResponse(store.vote(id, new Vote(voter, name, vote.place()), vote.voter()), by);
    }

    /** Between the first look at flight fares and the backup, so the database is awake anyway. */
    @Scheduled(cron = "0 40 3 * * *", zone = "Asia/Kolkata")
    void deleteOld() {
        log.info("Deleted {} old polls", store.deleteOld());
    }

    private Poll get(String id) {
        return (ID.matcher(id).matches() ? store.find(id) : Optional.<Poll>empty())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "This poll is over, or a part of its link is missing."));
    }

    private String newId() {
        return random.ints(ID_LENGTH, 0, LETTERS.length()).collect(StringBuilder::new, (id, i) -> id.append(LETTERS.charAt(i)), StringBuilder::append).toString();
    }

    private Priced price(PollTrips asked) {
        List<PlanResponse> plans = planner.planAll(asked.trips().stream().map(trip -> toPlan(asked, trip)).toList());
        PlanResponse first = plans.getFirst();
        return new Priced(first.startTown() == null ? first.startName() : first.startTown(),
                IntStream.range(0, plans.size()).mapToObj(i -> toDto(asked.trips().get(i), plans.get(i))).toList(),
                plans.stream().filter(plan -> plan.selected() == null).map(plan -> plan.destination().name() + ": " + plan.note()).findFirst().orElse(null));
    }

    private static PlanRequest toPlan(PollTrips t, PollTrips.Trip trip) {
        return new PlanRequest(t.zone(), t.city(), t.lat(), t.lng(), t.town(), null, trip.destination(),
                t.people(), t.children(), t.toddlers(), t.infants(), trip.days(), trip.tier(), trip.mode(), null, null,
                upcoming(trip.startDate()), trip.oneStop());
    }

    /** A vote can be opened after the day it was about. Then it has usual prices, like an old link to a plan. */
    private static LocalDate upcoming(LocalDate start) {
        return TripDay.inRange(start) ? start : null;
    }

    private PollResponse toResponse(Poll poll, Account by) {
        PollTrips t = poll.trips();
        Party party = Party.of(t.people(), t.children(), t.toddlers(), t.infants());
        Priced now = prices.to(t);
        return new PollResponse(poll.id(), now.from(), t.zone(), t.city(), t.lat(), t.lng(), t.town(),
                party.people(), party.children(), party.toddlers(), party.infants(), now.trips(),
                poll.votes().stream().map(vote -> new PollResponse.Vote(vote.name(), vote.place())).toList(),
                by == null ? null : poll.votes().stream().filter(vote -> vote.voter().equals(by.id())).map(Vote::place).findFirst().orElse(null));
    }

    private static PollResponse.Trip toDto(PollTrips.Trip trip, PlanResponse plan) {
        Optional<TravelOptionDto> way = plan.options().stream().filter(option -> option.mode().equals(plan.selected())).findFirst();
        return new PollResponse.Trip(trip.destination(), plan.destination().name(), trip.days(), trip.tier(),
                way.map(TravelOptionDto::mode).orElse(trip.mode()), plan.startDate(), Boolean.TRUE.equals(trip.oneStop()),
                way.map(TravelOptionDto::nights).orElse(0), way.map(TravelOptionDto::hoursOneWay).orElse(0.0),
                way.map(TravelOptionDto::perPerson).orElse(null));
    }
}
