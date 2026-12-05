package com.kaivalam.backend.security;

import com.kaivalam.backend.common.exception.RateLimitException;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedDeque;

@Component
public class AuthRateLimiter {

    private static final long WINDOW_SECONDS = 60L;
    private static final int MAX_ATTEMPTS = 20;

    private final Map<String, Deque<Long>> attempts = new ConcurrentHashMap<>();

    public void checkAllowed(String key) {
        long now = Instant.now().getEpochSecond();
        Deque<Long> timestamps = attempts.computeIfAbsent(key, k -> new ConcurrentLinkedDeque<>());

        synchronized (timestamps) {
            while (!timestamps.isEmpty() && (now - timestamps.peekFirst()) >= WINDOW_SECONDS) {
                timestamps.pollFirst();
            }
            if (timestamps.size() >= MAX_ATTEMPTS) {
                throw new RateLimitException("Too many authentication attempts. Please wait a minute and try again.");
            }
            timestamps.addLast(now);
        }
    }

    public void clearAll() {
        attempts.clear();
    }
}

