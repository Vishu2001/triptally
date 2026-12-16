package dev.vishal.triptally.catalog.service;

import dev.vishal.triptally.catalog.dto.CatalogResponse;

/** Service contract: what the planner form can offer (zones, destinations, tiers, vibes). */
public interface CatalogService {

    CatalogResponse overview();
}
