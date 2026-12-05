package com.kaivalam.backend.image.repository;

import com.kaivalam.backend.image.model.ImageEntityType;
import com.kaivalam.backend.image.model.ImageMetadata;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ImageMetadataRepository extends MongoRepository<ImageMetadata, String> {

    List<ImageMetadata> findByEntityTypeAndEntityIdOrderByIsPrimaryDescDisplayOrderAsc(
            ImageEntityType entityType,
            String entityId
    );

    Optional<ImageMetadata> findFirstByEntityTypeAndEntityIdAndIsPrimaryTrue(
            ImageEntityType entityType,
            String entityId
    );

    Optional<ImageMetadata> findByEntityTypeAndEntityIdAndImageUrl(
            ImageEntityType entityType,
            String entityId,
            String imageUrl
    );

    void deleteByEntityTypeAndEntityId(ImageEntityType entityType, String entityId);
}
