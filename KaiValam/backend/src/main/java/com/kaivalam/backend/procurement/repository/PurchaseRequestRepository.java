package com.kaivalam.backend.procurement.repository;

import com.kaivalam.backend.procurement.model.PurchaseRequest;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PurchaseRequestRepository extends MongoRepository<PurchaseRequest, String> {
    List<PurchaseRequest> findByStatusNot(String status);
    List<PurchaseRequest> findByOrderId(String orderId);
    List<PurchaseRequest> findByCreatedByUserIdOrderByCreatedAtDesc(String createdByUserId);
}

