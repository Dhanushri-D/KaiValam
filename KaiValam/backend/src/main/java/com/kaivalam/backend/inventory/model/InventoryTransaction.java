package com.kaivalam.backend.inventory.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "inventoryTransactions")
@CompoundIndex(name = "idx_inv_tx_mat_created", def = "{'materialId': 1, 'createdAt': -1}")
public class InventoryTransaction {

    @Id
    private String id;

    @Indexed(unique = true)
    private String transactionCode;

    private String inventoryItemId;
    private String materialId;
    private String materialCode;
    private String materialName;
    private String unit;

    private String type;
    private double quantityDelta;
    private double reservedDelta;
    private double balanceAfter;

    private String referenceType;
    private String referenceCode;
    private String performedByUserId;
    private String note;

    @Indexed(unique = true, sparse = true)
    private String idempotencyKey;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

