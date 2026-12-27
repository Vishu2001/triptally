package dev.vishal.triptally.catalog;

import java.io.IOException;
import java.io.InputStream;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;

import dev.vishal.triptally.catalog.model.ChildFares;
import dev.vishal.triptally.catalog.model.Holidays;
import dev.vishal.triptally.catalog.model.Places;
import tools.jackson.databind.json.JsonMapper;

@Configuration
class PlacesConfig {

    @Bean
    Places places(JsonMapper json, @Value("classpath:catalog/places.json") Resource file) throws IOException {
        try (InputStream in = file.getInputStream()) {
            return json.readValue(in, Places.class);
        }
    }

    @Bean
    ChildFares childFares(JsonMapper json, @Value("classpath:catalog/child-fares.json") Resource file) throws IOException {
        try (InputStream in = file.getInputStream()) {
            return json.readValue(in, ChildFares.class);
        }
    }

    @Bean
    Holidays holidays(JsonMapper json, @Value("classpath:catalog/holidays.json") Resource file) throws IOException {
        try (InputStream in = file.getInputStream()) {
            return json.readValue(in, Holidays.class);
        }
    }
}
