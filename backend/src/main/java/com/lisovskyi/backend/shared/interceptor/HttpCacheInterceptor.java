package com.lisovskyi.backend.shared.interceptor;

import com.lisovskyi.backend.shared.annotation.HttpCache;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.jspecify.annotations.NonNull;
import org.springframework.core.annotation.AnnotatedElementUtils;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import java.time.Duration;

public class HttpCacheInterceptor implements HandlerInterceptor {

    @Override
    public boolean preHandle(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull Object handler
    ) {
        if (!(handler instanceof HandlerMethod handlerMethod)) {
            return true;
        }

        HttpCache cache = AnnotatedElementUtils.findMergedAnnotation(handlerMethod.getMethod(), HttpCache.class);
        if (cache == null) {
            cache = AnnotatedElementUtils.findMergedAnnotation(handlerMethod.getBeanType(), HttpCache.class);
        }

        if (cache != null) {
            CacheControl cacheControl = CacheControl.maxAge(Duration.of(cache.value(), cache.unit()));
            cacheControl = cache.isPublic() ? cacheControl.cachePublic() : cacheControl.cachePrivate();
            response.setHeader(HttpHeaders.CACHE_CONTROL, cacheControl.getHeaderValue());
        }

        return true;
    }
}
