package com.kaivalam.backend.supplier.model;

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
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "supplierProfiles")
@CompoundIndex(name = "idx_supplier_verified_active", def = "{'verified': 1, 'active': 1}")
public class SupplierProfile {

    @Id
    private String id;

    @Indexed(unique = true, sparse = true)
    private String userId;

    @Indexed(unique = true)
    private String supplierCode;

    private String businessName;
    private String ownerName;
    private String email;
    private String phone;

    private String address;
    private String villageOrCity;
    private String district;
    private String state;

    @Builder.Default
    private List<String> materialCategories = new ArrayList<>();

    private String businessDescription;

    @Builder.Default
    private String returnPolicy = "7-day quality replacement guarantee";

    private String logoUrl;

    @Builder.Default
    private boolean verified = true;

    @Builder.Default
    private double reliabilityScore = 4.7;

    @Builder.Default
    private boolean active = true;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

