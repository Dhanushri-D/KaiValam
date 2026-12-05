package com.kaivalam.backend.payment.model;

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
@Document(collection = "paymentRecords")
public class PaymentRecord {

    @Id
    private String id;

    @Indexed(unique = true)
    private String referenceCode;

    private String category; // ARTISAN_PAYOUT | ORDER_PAYMENT_SIMULATED | SUPPLIER_SETTLEMENT

    @Indexed
    private String targetEntityId;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal amount;

    private String mode;
    private String status;
    private String notes;
    private String recordedByUserId;

    @Indexed(unique = true, sparse = true)
    private String idempotencyKey;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

