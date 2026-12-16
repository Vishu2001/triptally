package dev.vishal.triptally.admin.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;

import dev.vishal.triptally.admin.dto.CatalogDocument;
import dev.vishal.triptally.admin.dto.SaveCatalogRequest;
import dev.vishal.triptally.admin.service.AdminCatalogService;
import dev.vishal.triptally.catalog.model.CatalogVersion;
import dev.vishal.triptally.catalog.model.StoredCatalog;
import dev.vishal.triptally.catalog.repository.CatalogStore;
import dev.vishal.triptally.catalog.repository.impl.LiveCatalogRepository;
import dev.vishal.triptally.catalog.validation.CatalogReader;
import dev.vishal.triptally.common.exception.UnknownOptionException;
import tools.jackson.databind.json.JsonMapper;

@Service
public class AdminCatalogServiceImpl implements AdminCatalogService {

    private static final int HISTORY_SIZE = 50;

    private final CatalogStore store;
    private final LiveCatalogRepository live;
    private final CatalogReader reader;
    private final JsonMapper json;

    public AdminCatalogServiceImpl(CatalogStore store, LiveCatalogRepository live, CatalogReader reader, JsonMapper json) {
        this.store = store;
        this.live = live;
        this.reader = reader;
        this.json = json;
    }

    @Override
    public CatalogDocument live() {
        return document(store.find(live.version()).orElseThrow());
    }

    /** Checked first: a catalog that would break plans is refused and the live prices stay as they were. */
    @Override
    public CatalogDocument save(SaveCatalogRequest request) {
        String document = json.writeValueAsString(request.catalog());
        reader.read(document);
        StoredCatalog saved = store.save(document, request.checkedOn(), request.note().strip());
        live.use(saved);
        return document(saved);
    }

    @Override
    public List<CatalogVersion> history() {
        return store.versions(HISTORY_SIZE);
    }

    /** Going back saves the old prices again as the newest version, so the history still shows every step. */
    @Override
    public CatalogDocument restore(long version) {
        StoredCatalog old = store.find(version).orElseThrow(() -> new UnknownOptionException("version", String.valueOf(version)));
        StoredCatalog saved = store.save(old.json(), old.checkedOn(), "Back to version " + version + " (" + old.note() + ")");
        live.use(saved);
        return document(saved);
    }

    private CatalogDocument document(StoredCatalog s) {
        return new CatalogDocument(s.version(), s.checkedOn(), s.note(), s.createdAt(), json.readTree(s.json()));
    }
}
