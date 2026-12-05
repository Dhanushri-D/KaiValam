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

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "productionPlans")
@CompoundIndex(name = "idx_prod_plan_status_target", def = "{'status': 1, 'targetDate': 1}")
public class ProductionPlan {

    @Id
    private String id;

    @Indexed(unique = true)
    private String batchCode;

    @Indexed
    private String orderId;

    private String orderCode;
    private String productId;
    private String productNameSnapshot;

    private int requiredQty;

    @Builder.Default
    private int approvedQty = 0;

    @Builder.Default
    private int rejectedQty = 0;

    @Builder.Default
    private LocalDate startDate = LocalDate.now();

    private LocalDate targetDate;

    @Builder.Default
    private boolean materialsReserved = false;

    @Builder.Default
    private String priority = "NORMAL";

    @Builder.Default
    private List<String> stages = new ArrayList<>();

    @Builder.Default
    private int currentStageIndex = 0;

    @Builder.Default
    private int progressPct = 0;

    @Builder.Default
    private List<String> assignedArtisanIds = new ArrayList<>();

    @Builder.Default
    private String status = "PLANNED";

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

