package com.kaivalam.backend.inventory.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.annotation.Version;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "inventoryItems")
public class InventoryItem {

    @Id
    private String id;

    @Indexed(unique = true)
    private String materialId;

    @Indexed(unique = true)
    private String materialCode;

    private String materialName;
    private String unit;

    @Builder.Default
    private double availableQty = 0.0;

    @Builder.Default
    private double reservedQty = 0.0;

    @Builder.Default
    private double reorderLevel = 5.0;

    private String storageLocation;
    private LocalDate lastPurchaseDate;

    @Version
    private Long version;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public double getUsableQty() {
        return Math.max(0.0, Math.round((availableQty - reservedQty) * 100.0) / 100.0);
    }
}

