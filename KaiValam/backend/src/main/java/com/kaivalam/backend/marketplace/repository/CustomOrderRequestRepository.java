package com.kaivalam.backend.marketplace.repository;

import com.kaivalam.backend.marketplace.model.CustomOrderRequest;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface CustomOrderRequestRepository extends MongoRepository<CustomOrderRequest, String> {
    List<CustomOrderRequest> findByArtisanProfileIdOrderByCreatedAtDesc(String artisanProfileId);
    List<CustomOrderRequest> findByCustomerUserIdOrderByCreatedAtDesc(String customerUserId);
}

