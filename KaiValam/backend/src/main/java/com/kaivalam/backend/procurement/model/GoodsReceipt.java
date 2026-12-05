package com.kaivalam.backend.procurement.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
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
@Document(collection = "goodsReceipts")
public class GoodsReceipt {

    @Id
    private String id;

    @Indexed(unique = true)
    private String grnCode;

    @Indexed
    private String purchaseOrderId;

    private String poCode;
    private String materialId;

    private double receivedQty;
    private double acceptedQty;
    private double rejectedQty;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal actualUnitPrice;

    private String invoiceRef;
    private String notes;
    private String verifiedByUserId;

    @Indexed(unique = true, sparse = true)
    private String idempotencyKey;

    @Builder.Default
    private Instant receivedAt = Instant.now();

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

