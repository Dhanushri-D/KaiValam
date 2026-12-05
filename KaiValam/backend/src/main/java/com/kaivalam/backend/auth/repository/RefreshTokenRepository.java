package com.kaivalam.backend.auth.repository;

import com.kaivalam.backend.auth.model.RefreshToken;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface RefreshTokenRepository extends MongoRepository<RefreshToken, String> {
    Optional<RefreshToken> findByTokenHash(String tokenHash);
    List<RefreshToken> findByUserIdAndRevokedFalse(String userId);
    List<RefreshToken> findByFamilyIdAndRevokedFalse(String familyId);
}

