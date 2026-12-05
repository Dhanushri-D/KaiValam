package com.kaivalam.backend.quality.repository;

import com.kaivalam.backend.quality.model.ReworkTask;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ReworkTaskRepository extends MongoRepository<ReworkTask, String> {
    List<ReworkTask> findByArtisanProfileIdOrderByCreatedAtDesc(String artisanProfileId);
    List<ReworkTask> findAllByOrderByCreatedAtDesc();
    Optional<ReworkTask> findBySourceInspectionId(String sourceInspectionId);
    long countByStatusIn(List<String> statuses);
}

