package dev.vishal.triptally.planner.service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.FutureTask;
import java.util.function.Function;

import dev.vishal.triptally.planner.dto.TripDay;

/**
 * Answers for pages that are made to be shared, where many people ask the same thing at once. Each answer is worked out
 * once and kept till the end of the hour, which is as far as a price can be behind.
 */
public final class HourlyAnswers<Q, A> {

    /** How many answers to keep; the one not asked for the longest makes room. */
    private static final int KEPT = 100;

    private record Asked<Q>(Q question, LocalDateTime hour) {
    }

    private final Map<Asked<Q>, FutureTask<A>> answers = Collections.synchronizedMap(new LinkedHashMap<>(KEPT, 0.75f, true) {
        @Override
        protected boolean removeEldestEntry(Map.Entry<Asked<Q>, FutureTask<A>> eldest) {
            return size() > KEPT;
        }
    });

    private final Function<Q, A> workOut;

    public HourlyAnswers(Function<Q, A> workOut) {
        this.workOut = workOut;
    }

    public A to(Q question) {
        Asked<Q> asked = new Asked<>(question, LocalDateTime.now(TripDay.INDIA).truncatedTo(ChronoUnit.HOURS));
        FutureTask<A> answer = answers.computeIfAbsent(asked, a -> new FutureTask<>(() -> workOut.apply(a.question())));
        answer.run(); // whoever asks first works it out; for the others this does nothing, and they wait for it below
        try {
            return answer.get();
        } catch (ExecutionException e) {
            answers.remove(asked, answer);
            throw e.getCause() instanceof RuntimeException reason ? reason : new IllegalStateException(e.getCause());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }
}
