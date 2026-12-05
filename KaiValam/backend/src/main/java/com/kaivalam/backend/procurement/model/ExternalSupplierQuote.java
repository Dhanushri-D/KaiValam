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
@Document(collection = "externalSupplierQuotes")
@CompoundIndex(name = "idx_ext_quote_mat_price", def = "{'materialId': 1, 'unitPrice': 1}")
public class ExternalSupplierQuote {

    @Id
    private String id;

    @Indexed(unique = true)
    private String quoteCode;

    private String supplierName;
    private String contactNumber;
    private String location;

    private String materialId;
    private String materialName;
    private String unit;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal unitPrice;

    private double availableQty;

    @Builder.Default
    private String qualityGrade = "Grade A";

    @Builder.Default
    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal deliveryCharge = BigDecimal.ZERO;

    private LocalDate expectedDeliveryDate;

    @Builder.Default
    private int deliveryDays = 1;

    private String notes;
    private String enteredByUserId;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

