package dev.vishal.triptally.catalog.service.impl;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.stereotype.Service;

import dev.vishal.triptally.catalog.dto.CatalogResponse;
import dev.vishal.triptally.catalog.mapper.CatalogMapper;
import dev.vishal.triptally.catalog.repository.CatalogRepository;
import dev.vishal.triptally.catalog.service.CatalogService;
import dev.vishal.triptally.fares.repository.FareCheckStore;

@Service
public class CatalogServiceImpl implements CatalogService {

    private static final Logger log = LoggerFactory.getLogger(CatalogServiceImpl.class);

    /** Every visit asks for the catalog. This keeps them from each waking the database for a date that changes once a day. */
    static final Duration REMEMBER = Duration.ofMinutes(30);

    private record FaresChecked(LocalDate on, Instant readAt) {
    }

    private final CatalogRepository repository;
    private final CatalogMapper mapper;
    private final FareCheckStore fareChecks;
    private volatile FaresChecked faresChecked = new FaresChecked(null, Instant.MIN);

    public CatalogServiceImpl(CatalogRepository repository, CatalogMapper mapper, FareCheckStore fareChecks) {
        this.repository = repository;
        this.mapper = mapper;
        this.fareChecks = fareChecks;
    }

    @Override
    public CatalogResponse overview() {
        return mapper.toResponse(repository.findZones(), repository.findCities(), repository.findTiers(),
                repository.findDestinations(), repository.findVibes(), repository.pricesCheckedOn(), flightFaresCheckedOn());
    }

    private LocalDate flightFaresCheckedOn() {
        FaresChecked known = faresChecked;
        if (known.on() != null && known.readAt().plus(REMEMBER).isAfter(Instant.now())) {
            return known.on();
        }
        try {
            LocalDate on = fareChecks.lastCheckedOn().orElse(null);
            faresChecked = new FaresChecked(on, Instant.now());
            return on;
        } catch (DataAccessException e) {
            // Only a date under the prices: the planner works without the database, so it shouldn't stop for this.
            log.warn("Couldn't read when fares were last checked: {}", e.getMessage());
            return known.on();
        }
    }
}
