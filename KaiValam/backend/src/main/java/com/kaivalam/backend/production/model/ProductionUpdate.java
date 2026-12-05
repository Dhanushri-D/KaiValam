package com.kaivalam.backend.production.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "productionUpdates")
@CompoundIndex(name = "idx_prod_upd_plan_created", def = "{'productionPlanId': 1, 'createdAt': -1}")
public class ProductionUpdate {

    @Id
    private String id;

    private String productionPlanId;
    private String productionTaskId;
    private String updatedByUserId;
    private String stageName;
    private int completedQtyDelta;
    private String statusSnapshot;
    private String notes;

    @CreatedDate
    private Instant createdAt;
}

