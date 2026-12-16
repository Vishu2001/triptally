package dev.vishal.triptally.catalog.model;

import java.util.List;
import java.util.Map;

/**
 * Indian Railways Mail/Express fare rules, as data (see "trainFares" in catalog.json).
 * Changing a rate is a data change, not a code change.
 *
 * @param roundTo the final fare is rounded up to a multiple of this (₹5)
 * @param classes keyed by class code: SL, 3A, 2A, 1A
 */
public record TrainFareTable(String source, int roundTo, Map<String, ClassFare> classes) {

    /**
     * One travel class.
     *
     * @param minKm   minimum chargeable distance: shorter trips pay for this many km
     * @param gstRate 0 for sleeper, 0.05 for AC classes
     * @param bands   telescopic: each band's rate applies only to the km inside it, and
     *                longer distances get cheaper per km (the last band has no upper limit)
     */
    public record ClassFare(String label, int minKm, int reservation, int superfast, double gstRate, List<Band> bands) {
    }

    /** Rate per km up to {@code uptoKm} (null = no upper limit). */
    public record Band(Integer uptoKm, double perKm) {
    }
}
