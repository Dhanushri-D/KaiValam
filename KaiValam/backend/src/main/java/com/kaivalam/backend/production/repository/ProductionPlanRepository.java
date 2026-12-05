package com.kaivalam.backend.production.repository;

import com.kaivalam.backend.production.model.ProductionPlan;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ProductionPlanRepository extends MongoRepository<ProductionPlan, String> {
    Optional<ProductionPlan> findByBatchCode(String batchCode);
    List<ProductionPlan> findByStatus(String status);
    List<ProductionPlan> findByOrderId(String orderId);
    List<ProductionPlan> findAllByOrderByCreatedAtDesc();
    long countByStatusIn(List<String> statuses);
}

