package dev.vishal.triptally.catalog.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.vishal.triptally.catalog.dto.CatalogResponse;
import dev.vishal.triptally.catalog.service.CatalogService;

/** HTTP layer only: GET /api/catalog → the options the planner form shows. */
@RestController
@RequestMapping("/api/catalog")
public class CatalogController {

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public CatalogResponse overview() {
        return catalogService.overview();
    }
}
