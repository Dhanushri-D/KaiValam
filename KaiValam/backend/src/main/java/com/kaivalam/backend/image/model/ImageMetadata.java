package com.kaivalam.backend.image.model;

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

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "imageMetadata")
@CompoundIndex(name = "idx_image_entity", def = "{'entityType': 1, 'entityId': 1, 'isPrimary': -1}")
public class ImageMetadata {

    @Id
    private String id;

    private ImageEntityType entityType;

    private String entityId;

    private String imageUrl;

    @Builder.Default
    private String storageProvider = "LOCAL_STORAGE";

    private String storageIdentifier;

    private String fileName;

    private String altText;

    @Builder.Default
    private boolean isPrimary = true;

    @Builder.Default
    private int displayOrder = 0;

    private String uploadedByUserId;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}
