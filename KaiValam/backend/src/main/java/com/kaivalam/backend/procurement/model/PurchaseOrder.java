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
@Document(collection = "purchaseOrders")
@CompoundIndex(name = "idx_po_supplier_status", def = "{'supplierProfileId': 1, 'status': 1}")
@CompoundIndex(name = "idx_po_mat_status", def = "{'materialId': 1, 'status': 1}")
public class PurchaseOrder {

    @Id
    private String id;

    @Indexed(unique = true)
    private String poCode;

    private String materialId;
    private String materialCode;
    private String materialNameSnapshot;
    private String unit;

    @Builder.Default
    private String supplierSourceType = "REGISTERED"; // REGISTERED | EXTERNAL

    private String supplierProfileId;
    private String externalQuoteId;
    private String supplierNameSnapshot;
    private String supplierContactSnapshot;

    private double orderedQty;

    @Builder.Default
    private double receivedQty = 0.0;

    @Builder.Default
    private double acceptedQty = 0.0;

    @Builder.Default
    private double rejectedQty = 0.0;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal unitPrice;

    @Builder.Default
    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal deliveryCharge = BigDecimal.ZERO;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal totalCost;

    @Builder.Default
    private LocalDate orderDate = LocalDate.now();

    private LocalDate expectedDate;

    @Builder.Default
    private String status = "REQUESTED";

    @Builder.Default
    private String paymentStatus = "PENDING";

    private String createdByUserId;
    private String notes;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

