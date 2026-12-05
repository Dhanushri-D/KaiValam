package com.kaivalam.backend.security;

import com.kaivalam.backend.config.AppProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Deserializer;
import io.jsonwebtoken.io.Serializer;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

import javax.crypto.SecretKey;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.Date;
import java.util.Map;
import java.util.UUID;

@Service
public class JwtService {

    private final AppProperties appProperties;
    private final JsonMapper jsonMapper = JsonMapper.builder().build();
    private SecretKey signingKey;

    private final Serializer<Map<String, ?>> jackson3Serializer = new Serializer<>() {
        @Override
        public byte[] serialize(Map<String, ?> map) {
            return jsonMapper.writeValueAsBytes(map);
        }

        @Override
        public void serialize(Map<String, ?> map, OutputStream out) {
            try {
                out.write(jsonMapper.writeValueAsBytes(map));
            } catch (java.io.IOException e) {
                throw new io.jsonwebtoken.io.SerializationException("Failed to serialize JWT payload", e);
            }
        }
    };

    private final Deserializer<Map<String, ?>> jackson3Deserializer = new Deserializer<>() {
        @Override
        public Map<String, ?> deserialize(byte[] bytes) {
            return jsonMapper.readValue(bytes, new TypeReference<Map<String, Object>>() {});
        }

        @Override
        public Map<String, ?> deserialize(java.io.Reader reader) {
            return jsonMapper.readValue(reader, new TypeReference<Map<String, Object>>() {});
        }
    };

    public JwtService(AppProperties appProperties) {
        this.appProperties = appProperties;
    }

    @PostConstruct
    void init() {
        String rawSecret = appProperties.getJwt().getSecret();
        if (rawSecret == null || rawSecret.isBlank()) {
            throw new IllegalStateException("JWT_SECRET environment variable must be configured.");
        }
        byte[] keyBytes = rawSecret.getBytes(StandardCharsets.UTF_8);
        if (keyBytes.length < 32) {
            try {
                keyBytes = MessageDigest.getInstance("SHA-256").digest(keyBytes);
            } catch (NoSuchAlgorithmException e) {
                throw new IllegalStateException("SHA-256 unavailable", e);
            }
        }
        this.signingKey = Keys.hmacShaKeyFor(keyBytes);
    }

    public String generateAccessToken(UserPrincipal principal) {
        Instant now = Instant.now();
        Instant expiry = now.plusMillis(appProperties.getJwt().getAccessExpirationMs());
        return Jwts.builder()
                .json(jackson3Serializer)
                .id(UUID.randomUUID().toString())
                .subject(principal.getId())
                .claim("email", principal.getEmail())
                .claim("role", principal.getRole().name())
                .claim("name", principal.getFullName())
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(signingKey)
                .compact();
    }

    public Claims parseAndValidate(String token) throws JwtException {
        return Jwts.parser()
                .json(jackson3Deserializer)
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public String extractUserId(String token) {
        return parseAndValidate(token).getSubject();
    }

    public String extractJti(String token) {
        return parseAndValidate(token).getId();
    }

    public Instant extractExpiration(String token) {
        Date exp = parseAndValidate(token).getExpiration();
        return exp != null ? exp.toInstant() : Instant.now().plusMillis(appProperties.getJwt().getAccessExpirationMs());
    }

    public boolean isValid(String token) {
        try {
            parseAndValidate(token);
            return true;
        } catch (JwtException | IllegalArgumentException ex) {
            return false;
        }
    }
}
