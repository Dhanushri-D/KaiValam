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
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "qualityInspections")
@CompoundIndex(name = "idx_qc_status_date", def = "{'status': 1, 'inspectionDate': -1}")
@CompoundIndex(name = "idx_qc_plan_created", def = "{'productionPlanId': 1, 'createdAt': -1}")
public class QualityInspection {

    @Id
    private String id;

    @Indexed(unique = true)
    private String inspectionCode;

    private String productionPlanId;
    private String batchCode;
    private String productionTaskId;
    private String orderId;
    private String productId;
    private String productNameSnapshot;

    @Indexed
    private String artisanProfileId;

    private String artisanNameSnapshot;
    private String inspectorUserId;

    private int submittedQty;
    private int inspectedQty;
    private int passedQty;
    private int rejectedQty;

    @Builder.Default
    private List<DefectEntry> defects = new ArrayList<>();

    private String defectCategory;
    private String remarks;

    @Builder.Default
    private List<String> evidenceImageUrls = new ArrayList<>();

    private LocalDate submissionDate;
    private LocalDate inspectionDate;

    @Builder.Default
    private String status = "PENDING_INSPECTION";

    @Builder.Default
    private boolean isReworkSubmission = false;

    private String parentInspectionId;

    @Builder.Default
    private int reworkAttempt = 0;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DefectEntry {
        private String category;
        private int qty;
        private String description;
    }
}

