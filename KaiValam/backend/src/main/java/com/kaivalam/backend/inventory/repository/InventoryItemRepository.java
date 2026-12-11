package com.kaivalam.backend.inventory.repository;

import com.kaivalam.backend.inventory.model.InventoryItem;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface InventoryItemRepository extends MongoRepository<InventoryItem, String> {
    Optional<InventoryItem> findByMaterialId(String materialId);
    Optional<InventoryItem> findByMaterialCode(String materialCode);
    List<InventoryItem> findByMaterialIdIn(List<String> materialIds);
}

