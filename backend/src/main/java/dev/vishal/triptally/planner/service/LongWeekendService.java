package dev.vishal.triptally.planner.service;

import dev.vishal.triptally.planner.dto.LongWeekendRequest;
import dev.vishal.triptally.planner.dto.LongWeekendResponse;

/** Service contract for the long weekends page. */
public interface LongWeekendService {

    /** The long weekends from today on, with trips priced for each. */
    LongWeekendResponse find(LongWeekendRequest request);
}
