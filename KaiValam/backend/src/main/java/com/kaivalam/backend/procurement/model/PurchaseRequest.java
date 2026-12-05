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

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "purchaseRequests")
public class PurchaseRequest {

    @Id
    private String id;

    @Indexed(unique = true)
    private String requestCode;

    @Indexed
    private String orderId;

    private String orderCode;
    private String productId;
    private String productName;
    private int orderQty;

    @Builder.Default
    private List<MrpLine> lines = new ArrayList<>();

    @Indexed
    @Builder.Default
    private String status = "SHORTAGE_DETECTED";

    private String createdByUserId;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MrpLine {
        private String materialId;
        private String materialCode;
        private String materialName;
        private String unit;
        private double requiredQty;
    }
}

