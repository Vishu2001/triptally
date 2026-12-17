package dev.vishal.triptally.catalog.model;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Stream;

/** child-fares.json: what trains, buses and airlines charge for children, and where each rule was read. */
public record ChildFares(LocalDate checkedOn, LapFlight lapFlight, Map<String, Source> sources, List<StateBus> stateBuses) {

    /** What a baby under 2 pays to fly on a parent's lap, per flight. */
    public record LapFlight(int economy, int business) {
    }

    public record Source(String name, String url) {
    }

    /**
     * @param ordinaryShare part of the adult fare a child pays on ordinary buses
     * @param acShare       the same on AC and sleeper buses
     * @param reported      read in the news, not on the operator's own page: worth a mention, never used in a price
     */
    public record StateBus(String state, String operator, double ordinaryShare, double acShare, boolean reported, String rule, String url) {
    }

    /** The state operators likely to run between these two states: the destination's first. */
    public List<StateBus> busesBetween(String fromState, String toState) {
        return Stream.of(toState, fromState).filter(Objects::nonNull).distinct()
                .map(this::busOf).flatMap(Optional::stream).toList();
    }

    private Optional<StateBus> busOf(String state) {
        return stateBuses.stream().filter(b -> b.state().equals(state)).findFirst();
    }
}
