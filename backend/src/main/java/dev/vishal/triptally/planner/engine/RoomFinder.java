package dev.vishal.triptally.planner.engine;

import org.springframework.stereotype.Component;

import dev.vishal.triptally.planner.model.Party;

/**
 * The cheapest rooms for a family: a double sleeps 2, or 3 with an extra bed, and one child under 5
 * per room shares the parents' bed. Where adults can't get an extra bed, a child still gets a mattress.
 */
@Component
public class RoomFinder {

    public Combo cheapest(Party party, double rate, double extraBedFactor, boolean extraBeds) {
        int most = party.people();
        int mostWithBed = extraBeds ? most : party.children();
        double best = Double.POSITIVE_INFINITY;
        int doubles = 0;
        int withBed = 0;
        for (int b = 0; b <= mostWithBed; b++) {
            for (int d = 0; d <= most; d++) {
                int sleepers = party.adults() + party.children() + Math.max(0, party.underFive() - d - b);
                double cost = (d + b * extraBedFactor) * rate;
                if (2 * d + 3 * b >= sleepers && cost < best) {
                    best = cost;
                    doubles = d;
                    withBed = b;
                }
            }
        }
        String description = withBed == 0 ? doubles + " × double room"
                : (doubles == 0 ? "" : doubles + " × double room + ") + withBed + " × room with extra bed (3 people)";
        return new Combo((int) Math.round(best), description);
    }
}
