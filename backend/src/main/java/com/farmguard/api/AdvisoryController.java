package com.farmguard.api;

import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class AdvisoryController {
    private static final int MAX_REQUESTS_PER_MINUTE = 20;
    private final ConcurrentHashMap<String, RateLimitWindow> rateLimits = new ConcurrentHashMap<>();
    private final AdvisoryService advisoryService;

    public AdvisoryController(AdvisoryService advisoryService) {
        this.advisoryService = advisoryService;
    }

    @PostMapping("/api/advisory")
    public AdvisoryResponse advise(@Valid @RequestBody AdvisoryRequest request, HttpServletRequest httpRequest) {
        String clientIp = getClientIp(httpRequest);
        checkRateLimit(clientIp);
        return advisoryService.create(request);
    }

    private void checkRateLimit(String clientIp) {
        long currentMinute = Instant.now().getEpochSecond() / 60;
        RateLimitWindow window = rateLimits.compute(clientIp, (k, v) -> {
            if (v == null || v.minute != currentMinute) {
                return new RateLimitWindow(currentMinute, new AtomicInteger(1));
            }
            v.counter.incrementAndGet();
            return v;
        });

        if (window.counter.get() > MAX_REQUESTS_PER_MINUTE) {
            throw new ResponseStatusException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Advisory generation rate limit exceeded. Please wait a minute before requesting another AI advisory."
            );
        }
    }

    private String getClientIp(HttpServletRequest request) {
        String xf = request.getHeader("X-Forwarded-For");
        if (xf != null && !xf.isBlank()) {
            return xf.split(",")[0].trim();
        }
        return request.getRemoteAddr() != null ? request.getRemoteAddr() : "anonymous";
    }

    private static class RateLimitWindow {
        final long minute;
        final AtomicInteger counter;

        RateLimitWindow(long minute, AtomicInteger counter) {
            this.minute = minute;
            this.counter = counter;
        }
    }
}

