package com.kaivalam.backend.marketplace.model;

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

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "customOrderRequests")
@CompoundIndex(name = "idx_custom_req_artisan_status", def = "{'artisanProfileId': 1, 'status': 1}")
public class CustomOrderRequest {

    @Id
    private String id;

    @Indexed(unique = true)
    private String requestCode;

    private String customerUserId;
    private String customerName;
    private String customerContact;
    private String artisanProfileId;
    private String artisanNameSnapshot;
    private String productId;
    private String productName;
    private String requirements;
    private String budgetHint;
    private String referenceImageUrl;

    @Builder.Default
    private String status = "PENDING_QUOTE";

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal quotedPrice;

    private String prepTime;
    private String sellerNote;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

