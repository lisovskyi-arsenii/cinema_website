package com.lisovskyi.backend.shared.property;

import org.springframework.boot.context.properties.bind.DefaultValue;

import java.util.List;

public record CorsProperties(
        @DefaultValue("*") List<String> allowedOrigins,
        @DefaultValue({"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"}) List<String> allowedMethods,
        @DefaultValue("*") List<String> allowedHeaders
) {}
