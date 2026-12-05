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
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "supplierQuotes")
@CompoundIndex(name = "idx_sup_quote_mat_price", def = "{'materialId': 1, 'unitPrice': 1}")
public class SupplierQuote {

    @Id
    private String id;

    @Indexed(unique = true)
    private String quoteCode;

    private String supplierProfileId;
    private String supplierName;
    private String location;
    private String materialId;
    private String materialName;
    private String unit;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal unitPrice;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal bulkPrice;

    @Builder.Default
    private double bulkMinQty = 20.0;

    private double availableQty;
    private String qualityGrade;

    @Builder.Default
    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal deliveryCharge = BigDecimal.ZERO;

    @Builder.Default
    private int deliveryDays = 2;

    @Builder.Default
    private double reliabilityScore = 4.8;

    private LocalDate validUntil;
    private String notes;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

