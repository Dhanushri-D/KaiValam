package com.kaivalam.backend.review.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "reviews")
@CompoundIndex(name = "idx_review_product", def = "{'productId': 1, 'createdAt': -1}")
@CompoundIndex(name = "idx_review_artisan", def = "{'artisanProfileId': 1, 'createdAt': -1}")
public class Review {

    @Id
    private String id;

    private String productId;
    private String artisanProfileId;
    private String customerUserId;
    private String customerName;
    private int rating;
    private String comment;

    @Builder.Default
    private LocalDate reviewDate = LocalDate.now();

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}

