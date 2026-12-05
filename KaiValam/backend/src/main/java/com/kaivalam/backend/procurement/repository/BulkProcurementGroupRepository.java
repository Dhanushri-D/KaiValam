package com.kaivalam.backend.procurement.repository;

import com.kaivalam.backend.procurement.model.BulkProcurementGroup;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface BulkProcurementGroupRepository extends MongoRepository<BulkProcurementGroup, String> {
    List<BulkProcurementGroup> findAllByOrderByCreatedAtDesc();
}

