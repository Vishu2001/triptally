package dev.vishal.triptally.planner.engine;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.catalog.model.TrainFareTable;
import dev.vishal.triptally.catalog.model.TrainFareTable.Band;
import dev.vishal.triptally.catalog.model.TrainFareTable.ClassFare;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.common.exception.UnknownOptionException;
import dev.vishal.triptally.planner.model.TrainFare;

/**
 * Calculates a train fare from the distance, following the Indian Railways structure:
 * <ol>
 *   <li>charge at least the class's minimum distance</li>
 *   <li>base fare is <b>telescopic</b>: each distance band has its own rate per km, and later
 *       bands are cheaper (300 km costs more per km than 2,000 km)</li>
 *   <li>add the reservation fee and the superfast charge</li>
 *   <li>add GST (5% on AC classes, none on sleeper)</li>
 *   <li>round the total up to the next ₹5</li>
 * </ol>
 * The rates live in catalog.json, so the formula works for any pair of stations in India.
 */
@Component
public class TrainFareCalculator {

    private final CatalogRepository catalog;

    public TrainFareCalculator(CatalogRepository catalog) {
        this.catalog = catalog;
    }

    public TrainFare fare(String classCode, int railKm) {
        TrainFareTable table = catalog.trainFares();
        ClassFare cls = table.classes().get(classCode);
        if (cls == null) {
            throw new UnknownOptionException("train class", classCode);
        }
        int km = Math.max(cls.minKm(), railKm);
        int base = (int) Math.round(telescopic(cls, km));
        int beforeGst = base + cls.reservation() + cls.superfast();
        int gst = (int) Math.round(beforeGst * cls.gstRate());
        int total = roundUp(beforeGst + gst, table.roundTo());
        return new TrainFare(cls.label(), km, base, cls.reservation(), cls.superfast(), gst, total);
    }

    private static double telescopic(ClassFare cls, int km) {
        double fare = 0;
        int from = 0;
        for (Band band : cls.bands()) {
            int to = band.uptoKm() == null ? Integer.MAX_VALUE : band.uptoKm();
            int kmInBand = Math.min(km, to) - from;
            if (kmInBand <= 0) {
                break;
            }
            fare += kmInBand * band.perKm();
            from = to;
        }
        return fare;
    }

    private static int roundUp(int amount, int step) {
        return (amount + step - 1) / step * step;
    }
}
