package com.kaivalam.backend.order.repository;

import com.kaivalam.backend.order.model.OrderItem;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface OrderItemRepository extends MongoRepository<OrderItem, String> {
    List<OrderItem> findByOrderId(String orderId);
    List<OrderItem> findByArtisanProfileId(String artisanProfileId);
}

