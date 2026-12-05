package com.kaivalam.backend.payment.repository;

import com.kaivalam.backend.payment.model.ArtisanPayment;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ArtisanPaymentRepository extends MongoRepository<ArtisanPayment, String> {
    List<ArtisanPayment> findByArtisanProfileIdOrderByCreatedAtDesc(String artisanProfileId);
    List<ArtisanPayment> findAllByOrderByCreatedAtDesc();
    Optional<ArtisanPayment> findByQualityInspectionId(String qualityInspectionId);
    Optional<ArtisanPayment> findByIdempotencyKey(String idempotencyKey);
}

