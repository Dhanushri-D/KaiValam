package com.kaivalam.backend.production.model;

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
@Document(collection = "productionTasks")
@CompoundIndex(name = "idx_prod_task_artisan_status", def = "{'artisanProfileId': 1, 'status': 1}")
public class ProductionTask {

    @Id
    private String id;

    @Indexed(unique = true)
    private String taskCode;

    @Indexed
    private String productionPlanId;

    private String batchCode;
    private String orderId;
    private String artisanProfileId;
    private String artisanNameSnapshot;
    private String productId;
    private String productNameSnapshot;

    private int assignedQty;

    @Builder.Default
    private int completedQty = 0;

    @Builder.Default
    private int acceptedQty = 0;

    @Builder.Default
    private int rejectedQty = 0;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal ratePerUnit;

    private LocalDate dueDate;
    private LocalDate completionDate;

    @Builder.Default
    private boolean isRework = false;

    private String parentInspectionId;

    @Builder.Default
    private int reworkAttempt = 0;

    private String reworkReason;
    private String reworkNotes;

    @Builder.Default
    private String status = "ASSIGNED";

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

