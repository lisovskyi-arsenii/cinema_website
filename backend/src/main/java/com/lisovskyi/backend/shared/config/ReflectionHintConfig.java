package com.lisovskyi.backend.shared.config;

import com.lisovskyi.backend.shared.runtime_hints.NativeRuntimeHints;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.ImportRuntimeHints;

@Configuration(proxyBeanMethods = false)
@ImportRuntimeHints(NativeRuntimeHints.class)
public class ReflectionHintConfig {
}
