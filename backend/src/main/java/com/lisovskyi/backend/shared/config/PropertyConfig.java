package com.lisovskyi.backend.shared.config;

import com.lisovskyi.backend.shared.property.AppProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(AppProperties.class)
public class PropertyConfig {
}
