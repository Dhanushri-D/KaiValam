package com.kaivalam.backend.quality.model;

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

import java.time.Instant;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "reworkTasks")
@CompoundIndex(name = "idx_rework_artisan_status", def = "{'artisanProfileId': 1, 'status': 1}")
public class ReworkTask {

    @Id
    private String id;

    @Indexed(unique = true)
    private String reworkCode;

    private String productionPlanId;
    private String batchCode;
    private String productionTaskId;

    @Indexed(unique = true)
    private String sourceInspectionId;

    private String artisanProfileId;
    private String artisanNameSnapshot;
    private String productNameSnapshot;

    private int rejectedQty;
    private String defectCategory;
    private String defectDescription;
    private String inspectorRemarks;
    private int reworkAttempt;
    private LocalDate dueDate;

    @Builder.Default
    private String status = "OPEN";

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

