package com.kaivalam.backend.artisan.model;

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
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "artisanProfiles")
@CompoundIndex(name = "idx_artisan_cluster_pub", def = "{'clusterId': 1, 'verificationStatus': 1, 'isPublished': 1}")
public class ArtisanProfile {

    @Id
    private String id;

    @Indexed(unique = true, sparse = true)
    private String userId;

    @Indexed(unique = true)
    private String artisanCode;

    private String fullName;
    private String businessName;

    @Indexed(unique = true)
    private String slug;

    private String storeUrl;
    private String category;

    @Builder.Default
    private List<String> skills = new ArrayList<>();

    @Builder.Default
    private Integer experienceYears = 1;

    private String address;
    private String village;
    private String district;
    private String state;

    private String clusterId;
    private String groupName;

    @Builder.Default
    private String paymentMethod = "PIECE_RATE";

    @Builder.Default
    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal pieceRateDefault = new BigDecimal("25.00");

    @Builder.Default
    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal dailyWage = new BigDecimal("400.00");

    private String profileImageUrl;
    private String logoUrl;

    @Builder.Default
    private String coverTheme = "from-[#245B45] via-[#1C4A38] to-[#8F6111]";

    private String description;

    @Builder.Default
    private List<String> storeCategories = new ArrayList<>();

    @Builder.Default
    private String verificationStatus = "VERIFIED";

    @Builder.Default
    private boolean isPublished = true;

    @Builder.Default
    private double rating = 4.8;

    @Builder.Default
    private int reviewsCount = 0;

    @Builder.Default
    private String activeStatus = "ACTIVE";

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

