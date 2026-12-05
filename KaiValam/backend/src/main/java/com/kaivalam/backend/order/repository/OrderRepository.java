package com.kaivalam.backend.order.repository;

import com.kaivalam.backend.order.model.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends MongoRepository<Order, String> {
    Optional<Order> findByOrderCode(String orderCode);
    Page<Order> findByCustomerUserIdOrderByCreatedAtDesc(String customerUserId, Pageable pageable);
    Page<Order> findByAssignedArtisanIdOrderByCreatedAtDesc(String assignedArtisanId, Pageable pageable);
    List<Order> findByAssignedArtisanId(String assignedArtisanId);
    long countByStatusNotIn(List<String> statuses);
}

