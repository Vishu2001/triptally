package dev.vishal.triptally.admin.service;

import java.util.List;

import dev.vishal.triptally.admin.dto.CatalogDocument;
import dev.vishal.triptally.admin.dto.SaveCatalogRequest;
import dev.vishal.triptally.catalog.model.CatalogVersion;

/** Editing prices: read the live catalog, save a new version, see the history, go back to an old version. */
public interface AdminCatalogService {

    CatalogDocument live();

    CatalogDocument save(SaveCatalogRequest request);

    List<CatalogVersion> history();

    CatalogDocument restore(long version);
}
