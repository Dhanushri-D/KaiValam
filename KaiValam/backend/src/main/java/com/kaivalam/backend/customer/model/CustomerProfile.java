package com.kaivalam.backend.customer.model;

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

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "customerProfiles")
public class CustomerProfile {

    @Id
    private String id;

    @Indexed(unique = true, sparse = true)
    private String userId;

    @Indexed(unique = true)
    private String customerCode;

    private String fullName;

    @Indexed
    private String email;

    private String phone;
    private String deliveryAddress;
    private String city;
    private String district;
    private String state;
    private String profileImageUrl;

    @Builder.Default
    private int ordersCount = 0;

    @Builder.Default
    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal totalSpent = BigDecimal.ZERO;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

