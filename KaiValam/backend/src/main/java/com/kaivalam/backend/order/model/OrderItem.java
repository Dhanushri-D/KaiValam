package com.kaivalam.backend.order.model;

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
@Document(collection = "orderItems")
@CompoundIndex(name = "idx_order_item", def = "{'orderId': 1, 'productId': 1}")
public class OrderItem {

    @Id
    private String id;

    private String orderId;
    private String productId;
    private String productCode;
    private String productNameSnapshot;

    @Indexed
    private String artisanProfileId;

    private String variation;
    private int quantity;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal unitPriceSnapshot;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal lineTotal;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

