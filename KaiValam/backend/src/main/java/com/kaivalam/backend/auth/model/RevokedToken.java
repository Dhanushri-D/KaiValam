package com.kaivalam.backend.auth.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "revokedTokens")
public class RevokedToken {

    @Id
    private String id;

    @Indexed(unique = true)
    private String jti;

    private String userId;

    @Indexed(expireAfter = "0s")
    private Instant expiresAt;

    private Instant revokedAt;
}
