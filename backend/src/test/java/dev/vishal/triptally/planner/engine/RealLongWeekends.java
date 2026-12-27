package dev.vishal.triptally.planner.engine;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;

import dev.vishal.triptally.catalog.model.Holidays;
import tools.jackson.databind.json.JsonMapper;

/** The long weekends in holidays.json, for unit tests without Spring. */
public final class RealLongWeekends {

    private RealLongWeekends() {
    }

    public static LongWeekends read() {
        try (InputStream in = RealLongWeekends.class.getResourceAsStream("/catalog/holidays.json")) {
            return new LongWeekends(JsonMapper.builder().build().readValue(in, Holidays.class));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
