package com.kaivalam.backend.production.repository;

import com.kaivalam.backend.production.model.ProductionUpdate;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ProductionUpdateRepository extends MongoRepository<ProductionUpdate, String> {
    List<ProductionUpdate> findByProductionPlanIdOrderByCreatedAtDesc(String productionPlanId);
}

