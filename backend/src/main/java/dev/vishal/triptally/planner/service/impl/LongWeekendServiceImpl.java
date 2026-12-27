package dev.vishal.triptally.planner.service.impl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.FutureTask;
import java.util.stream.IntStream;
import java.util.stream.Stream;

import org.springframework.stereotype.Service;

import dev.vishal.triptally.catalog.model.ComfortTier;
import dev.vishal.triptally.catalog.model.Holidays;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.common.exception.UnknownOptionException;
import dev.vishal.triptally.planner.dto.LongWeekendRequest;
import dev.vishal.triptally.planner.dto.LongWeekendResponse;
import dev.vishal.triptally.planner.dto.LongWeekendResponse.Trip;
import dev.vishal.triptally.planner.dto.LongWeekendResponse.Weekend;
import dev.vishal.triptally.planner.dto.TripDay;
import dev.vishal.triptally.planner.engine.LongWeekends;
import dev.vishal.triptally.planner.engine.OriginResolver;
import dev.vishal.triptally.planner.engine.WeekendTrips;
import dev.vishal.triptally.planner.mapper.PlanMapper;
import dev.vishal.triptally.planner.model.LongWeekend;
import dev.vishal.triptally.planner.model.Origin;
import dev.vishal.triptally.planner.model.Party;
import dev.vishal.triptally.planner.model.TripIdea;
import dev.vishal.triptally.planner.service.LongWeekendService;

/**
 * The page is made to be shared, so many people ask the same thing at once. Each answer is kept till the end of the
 * hour, which is as far as a price can be behind. Answers for a point on the map aren't: we promise not to keep where
 * someone is.
 */
@Service
public class LongWeekendServiceImpl implements LongWeekendService {

    /** How many answers to keep; the one not asked for the longest makes room. */
    private static final int KEPT = 100;

    private record Question(LongWeekendRequest request, LocalDateTime hour) {
    }

    private final Map<Question, FutureTask<LongWeekendResponse>> answers = Collections.synchronizedMap(new LinkedHashMap<>(KEPT, 0.75f, true) {
        @Override
        protected boolean removeEldestEntry(Map.Entry<Question, FutureTask<LongWeekendResponse>> eldest) {
            return size() > KEPT;
        }
    });

    private final CatalogRepository catalog;
    private final OriginResolver origins;
    private final Holidays holidays;
    private final LongWeekends longWeekends;
    private final WeekendTrips trips;
    private final FareFetcher fares;

    public LongWeekendServiceImpl(CatalogRepository catalog, OriginResolver origins, Holidays holidays, LongWeekends longWeekends, WeekendTrips trips,
                                  FareFetcher fares) {
        this.catalog = catalog;
        this.origins = origins;
        this.holidays = holidays;
        this.longWeekends = longWeekends;
        this.trips = trips;
        this.fares = fares;
    }

    @Override
    public LongWeekendResponse find(LongWeekendRequest request) {
        if (request.lat() != null) {
            return workOut(request);
        }
        Question question = new Question(request, LocalDateTime.now(TripDay.INDIA).truncatedTo(ChronoUnit.HOURS));
        FutureTask<LongWeekendResponse> answer = answers.computeIfAbsent(question, q -> new FutureTask<>(() -> workOut(q.request())));
        answer.run(); // whoever asks first works it out; for the others this does nothing, and they wait for it below
        try {
            return answer.get();
        } catch (ExecutionException e) {
            answers.remove(question, answer);
            throw e.getCause() instanceof RuntimeException reason ? reason : new IllegalStateException(e.getCause());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }

    private LongWeekendResponse workOut(LongWeekendRequest request) {
        Origin origin = origins.resolve(request.zone(), request.city(), request.lat(), request.lng(), request.town(), request.near());
        ComfortTier tier = catalog.findTier(request.tier()).orElseThrow(() -> new UnknownOptionException("tier", request.tier()));
        Party party = Party.of(request.people(), null, null, null);
        String list = request.list() == null ? holidays.listFor(origin.state()) : request.list();
        if (!holidays.lists().containsKey(list)) {
            throw new UnknownOptionException("list", list);
        }
        LocalDate today = TripDay.today();
        List<LongWeekend> weekends = toCome(longWeekends.in(list).weekends(), today);
        List<LongWeekend> breaks = toCome(longWeekends.in(list).breaks(), today);
        List<List<TripIdea>> onWeekends = trips.pick(origin, tier, party, today, weekends);
        List<List<TripIdea>> onBreaks = trips.pick(origin, tier, party, today, breaks);
        fares.fetch(Stream.of(onWeekends, onBreaks).flatMap(List::stream).flatMap(List::stream).filter(TripIdea::byAir).map(TripIdea::trip).toList(), false);
        return new LongWeekendResponse(origin.label(), list, List.copyOf(holidays.lists().keySet()), holidays.checkedOn(),
                toDtos(weekends, onWeekends), toDtos(breaks, onBreaks));
    }

    private static List<LongWeekend> toCome(List<LongWeekend> all, LocalDate today) {
        return all.stream().filter(w -> !w.from().isBefore(today)).toList();
    }

    private List<Weekend> toDtos(List<LongWeekend> weekends, List<List<TripIdea>> ideas) {
        return IntStream.range(0, weekends.size()).mapToObj(i -> toDto(weekends.get(i), trips.withNewFares(ideas.get(i)))).toList();
    }

    private Weekend toDto(LongWeekend w, List<TripIdea> ideas) {
        return new Weekend(w.name(), w.from(), w.to(), w.days(), w.leaves(), w.holidays(),
                w.holidays().values().stream().anyMatch(holidays.byTheMoon()::contains),
                ideas.stream().map(LongWeekendServiceImpl::toDto).toList());
    }

    private static Trip toDto(TripIdea idea) {
        return new Trip(idea.destination().key(), idea.destination().name(), idea.start(), idea.days(),
                idea.way().mode().key(), PlanMapper.halfHours(idea.way().hoursOneWay()), idea.perPerson(), idea.offSeason());
    }
}
