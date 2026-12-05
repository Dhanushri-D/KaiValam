package com.kaivalam.backend.quality.repository;

import com.kaivalam.backend.quality.model.QualityInspection;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface QualityInspectionRepository extends MongoRepository<QualityInspection, String> {
    List<QualityInspection> findAllByOrderByCreatedAtDesc();
    List<QualityInspection> findByArtisanProfileIdOrderByCreatedAtDesc(String artisanProfileId);
    List<QualityInspection> findByProductionPlanIdOrderByCreatedAtDesc(String productionPlanId);
    boolean existsByProductionTaskIdAndStatus(String productionTaskId, String status);
    boolean existsByProductionPlanIdAndStatus(String productionPlanId, String status);
    long countByStatus(String status);
}

