package com.kaivalam.backend.auth.repository;

import com.kaivalam.backend.auth.model.RevokedToken;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface RevokedTokenRepository extends MongoRepository<RevokedToken, String> {
    boolean existsByJti(String jti);
}
