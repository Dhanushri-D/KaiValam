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
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "orders")
@CompoundIndex(name = "idx_order_customer_created", def = "{'customerUserId': 1, 'createdAt': -1}")
@CompoundIndex(name = "idx_order_artisan_status", def = "{'assignedArtisanId': 1, 'status': 1}")
public class Order {

    @Id
    private String id;

    @Indexed(unique = true)
    private String orderCode;

    private String customerProfileId;
    private String customerUserId;
    private String customerNameSnapshot;
    private String customerPhoneSnapshot;
    private String shippingAddressSnapshot;

    private String assignedArtisanId;
    private String assignedGroup;

    // Primary item summary for list views; detailed items live in orderItems
    private String primaryProductId;
    private String primaryProductName;
    private int totalQuantity;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal totalAmount;

    @Builder.Default
    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal deliveryFee = BigDecimal.ZERO;

    @Builder.Default
    private String paymentMethod = "SIMULATED_OFFLINE";

    @Builder.Default
    private String paymentStatus = "PENDING";

    @Builder.Default
    private String status = "NEW";

    @Builder.Default
    private LocalDate orderDate = LocalDate.now();

    private LocalDate expectedDelivery;

    @Builder.Default
    private List<TimelineEvent> timeline = new ArrayList<>();

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TimelineEvent {
        private String status;
        private Instant timestamp;
        private String note;
        private String updatedByUserId;
    }
}

