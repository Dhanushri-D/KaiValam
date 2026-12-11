package com.kaivalam.backend.inventory.repository;

import com.kaivalam.backend.inventory.model.InventoryTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface InventoryTransactionRepository extends MongoRepository<InventoryTransaction, String> {
    Page<InventoryTransaction> findAllByOrderByCreatedAtDesc(Pageable pageable);
    Page<InventoryTransaction> findByMaterialIdInOrderByCreatedAtDesc(List<String> materialIds, Pageable pageable);
    List<InventoryTransaction> findByMaterialIdOrderByCreatedAtDesc(String materialId);
    List<InventoryTransaction> findByMaterialIdInOrderByCreatedAtDesc(List<String> materialIds);
    Optional<InventoryTransaction> findByIdempotencyKey(String idempotencyKey);
}

