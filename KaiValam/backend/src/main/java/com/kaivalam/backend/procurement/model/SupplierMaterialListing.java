package com.kaivalam.backend.procurement.model;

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
import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.mapping.FieldType;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "supplierMaterialListings")
@CompoundIndex(name = "idx_sup_listing_unique", def = "{'supplierProfileId': 1, 'materialId': 1}", unique = true)
public class SupplierMaterialListing {

    @Id
    private String id;

    @Indexed(unique = true)
    private String listingCode;

    private String supplierProfileId;
    private String supplierNameSnapshot;
    private String supplierLocationSnapshot;
    private String materialId;
    private String materialCode;
    private String materialName;
    private String unit;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal unitPrice;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal bulkPrice;

    @Builder.Default
    private double bulkMinQty = 20.0;

    @Builder.Default
    private double availableQty = 0.0;

    @Builder.Default
    private double minOrderQty = 1.0;

    @Builder.Default
    private String qualityGrade = "Grade A";

    @Builder.Default
    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal deliveryCharge = BigDecimal.ZERO;

    @Builder.Default
    private int deliveryDays = 2;

    private String notes;

    @Builder.Default
    private boolean active = true;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

