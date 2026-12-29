package dev.vishal.triptally.common.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import dev.vishal.triptally.admin.security.AdminTokenInterceptor;
import dev.vishal.triptally.common.limits.RateLimitInterceptor;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * The frontend (localhost:3000) runs on a different origin than this API (localhost:8080),
 * so browsers need CORS permission to call it. Allowed origins come from config.
 * Also puts the rate limit in front of /api/**, and the admin token check in front of /api/admin/**.
 */
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    private final String[] allowedOrigins;
    private final RateLimitInterceptor rateLimit;
    private final AdminTokenInterceptor adminToken;

    public CorsConfig(@Value("${app.cors.allowed-origins}") String[] allowedOrigins, RateLimitInterceptor rateLimit,
            AdminTokenInterceptor adminToken) {
        this.allowedOrigins = allowedOrigins;
        this.rateLimit = rateLimit;
        this.adminToken = adminToken;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(allowedOrigins)
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("Content-Type", "Authorization")
                .maxAge(3600);
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(rateLimit).addPathPatterns("/api/**");
        registry.addInterceptor(adminToken).addPathPatterns("/api/admin/**");
    }
}
