package com.kaivalam.backend.production.repository;

import com.kaivalam.backend.production.model.ProductionTask;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ProductionTaskRepository extends MongoRepository<ProductionTask, String> {
    Optional<ProductionTask> findByTaskCode(String taskCode);
    List<ProductionTask> findByArtisanProfileIdOrderByCreatedAtDesc(String artisanProfileId);
    List<ProductionTask> findByProductionPlanId(String productionPlanId);
    List<ProductionTask> findAllByOrderByCreatedAtDesc();
    long countByStatusIn(List<String> statuses);
}

