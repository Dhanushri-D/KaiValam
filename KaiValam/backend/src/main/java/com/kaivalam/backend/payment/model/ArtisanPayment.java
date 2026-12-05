package com.kaivalam.backend.payment.model;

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
@Document(collection = "artisanPayments")
@CompoundIndex(name = "idx_pay_artisan_status", def = "{'artisanProfileId': 1, 'status': 1}")
public class ArtisanPayment {

    @Id
    private String id;

    @Indexed(unique = true)
    private String paymentCode;

    private String artisanProfileId;
    private String artisanNameSnapshot;
    private String productionPlanId;
    private String batchCode;

    @Indexed(unique = true, sparse = true)
    private String qualityInspectionId;

    private String inspectionCode;
    private String paymentMethod; // PIECE_RATE | TASK_BASED | DAILY_WAGE
    private String workCompletedLabel;

    private int acceptedQty;

    @Builder.Default
    private int rejectedQtyExcluded = 0;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal rate;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal grossEarnings;

    @Builder.Default
    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal advances = BigDecimal.ZERO;

    @Builder.Default
    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal deductions = BigDecimal.ZERO;

    @Builder.Default
    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal paidAmount = BigDecimal.ZERO;

    @Builder.Default
    private String status = "PENDING"; // PENDING | APPROVED | PARTIALLY_PAID | PAID

    @Builder.Default
    private LocalDate paymentDate = LocalDate.now();

    @Indexed(unique = true, sparse = true)
    private String idempotencyKey;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

