package dev.vishal.triptally.admin.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.vishal.triptally.admin.dto.CatalogDocument;
import dev.vishal.triptally.admin.dto.SaveCatalogRequest;
import dev.vishal.triptally.admin.service.AdminCatalogService;
import dev.vishal.triptally.catalog.model.CatalogVersion;
import jakarta.validation.Valid;

/**
 * Price editing for the site owner. Every call needs the admin token (AdminTokenInterceptor).
 * <pre>
 * GET  /api/admin/catalog                          the live catalog
 * PUT  /api/admin/catalog                          save new prices (a new version)
 * GET  /api/admin/catalog/versions                 the history, newest first
 * POST /api/admin/catalog/versions/{v}/restore     make an old version live again
 * </pre>
 */
@RestController
@RequestMapping("/api/admin/catalog")
public class AdminCatalogController {

    private final AdminCatalogService service;

    public AdminCatalogController(AdminCatalogService service) {
        this.service = service;
    }

    @GetMapping
    public CatalogDocument live() {
        return service.live();
    }

    @PutMapping
    public CatalogDocument save(@Valid @RequestBody SaveCatalogRequest request) {
        return service.save(request);
    }

    @GetMapping("/versions")
    public List<CatalogVersion> history() {
        return service.history();
    }

    @PostMapping("/versions/{version}/restore")
    public CatalogDocument restore(@PathVariable long version) {
        return service.restore(version);
    }
}
