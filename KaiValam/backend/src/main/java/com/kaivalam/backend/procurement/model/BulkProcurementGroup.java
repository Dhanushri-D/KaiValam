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
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "bulkProcurementGroups")
public class BulkProcurementGroup {

    @Id
    private String id;

    @Indexed(unique = true)
    private String groupCode;

    private String title;
    private String materialId;
    private String materialName;
    private String unit;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal individualUnitPrice;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal bulkUnitPrice;

    private String selectedSupplierId;
    private String selectedSupplierName;

    @Builder.Default
    private String status = "OPEN_FOR_CONFIRMATION";

    private String purchaseOrderId;
    private String poCode;

    @Builder.Default
    private List<BulkParticipant> participants = new ArrayList<>();

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BulkParticipant {
        private String artisanProfileId;
        private String artisanName;
        private double qty;
        private boolean confirmed;
    }
}

