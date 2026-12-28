package dev.vishal.triptally.planner.service.impl;

import java.time.LocalDate;
import java.util.List;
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
import dev.vishal.triptally.planner.service.HourlyAnswers;
import dev.vishal.triptally.planner.service.LongWeekendService;

/** Answers are kept for a while, but not for a point on the map: we promise not to keep where someone is. */
@Service
public class LongWeekendServiceImpl implements LongWeekendService {

    private final HourlyAnswers<LongWeekendRequest, LongWeekendResponse> answers = new HourlyAnswers<>(this::workOut);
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
        return request.lat() == null ? answers.to(request) : workOut(request);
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
