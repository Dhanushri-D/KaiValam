package com.kaivalam.backend.artisan.repository;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ArtisanProfileRepository extends MongoRepository<ArtisanProfile, String> {
    Optional<ArtisanProfile> findByUserId(String userId);
    Optional<ArtisanProfile> findBySlug(String slug);
    Optional<ArtisanProfile> findByArtisanCode(String artisanCode);
    boolean existsBySlug(String slug);
    List<ArtisanProfile> findByIsPublishedTrueAndVerificationStatus(String verificationStatus);
    List<ArtisanProfile> findByClusterId(String clusterId);
}

