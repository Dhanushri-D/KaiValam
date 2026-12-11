package com.kaivalam.backend.procurement.repository;

import com.kaivalam.backend.procurement.model.PurchaseOrder;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface PurchaseOrderRepository extends MongoRepository<PurchaseOrder, String> {
    Optional<PurchaseOrder> findByPoCode(String poCode);
    List<PurchaseOrder> findBySupplierProfileIdOrderByCreatedAtDesc(String supplierProfileId);
    List<PurchaseOrder> findAllByOrderByCreatedAtDesc();
    List<PurchaseOrder> findByCreatedByUserIdOrderByCreatedAtDesc(String createdByUserId);
    long countByStatusNotIn(List<String> statuses);
}

