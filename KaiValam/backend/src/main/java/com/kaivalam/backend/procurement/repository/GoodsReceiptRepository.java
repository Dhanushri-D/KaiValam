package com.kaivalam.backend.procurement.repository;

import com.kaivalam.backend.procurement.model.GoodsReceipt;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface GoodsReceiptRepository extends MongoRepository<GoodsReceipt, String> {
    List<GoodsReceipt> findByPurchaseOrderIdOrderByCreatedAtDesc(String purchaseOrderId);
    List<GoodsReceipt> findByPurchaseOrderIdInOrderByCreatedAtDesc(List<String> purchaseOrderIds);
    Optional<GoodsReceipt> findByIdempotencyKey(String idempotencyKey);
}

