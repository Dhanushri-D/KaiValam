package com.kaivalam.backend.inventory.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.mapping.FieldType;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "materials")
@CompoundIndex(name = "idx_material_owner_name", def = "{'createdByUserId': 1, 'name': 1}", unique = true)
public class Material {

    @Id
    private String id;

    @Indexed(unique = true)
    private String materialCode;

    @Indexed
    private String name;

    private String category;
    private String unit;
    private double minStockLevel;
    private String storageLocation;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal avgPurchasePrice;

    private String preferredSupplierName;

    private String imageUrl;
    private String createdByUserId;

    @Builder.Default
    private boolean active = true;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

