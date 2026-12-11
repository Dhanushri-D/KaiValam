package com.kaivalam.backend.inventory.repository;

import com.kaivalam.backend.inventory.model.Material;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface MaterialRepository extends MongoRepository<Material, String> {
    Optional<Material> findByMaterialCode(String materialCode);
    Optional<Material> findByNameIgnoreCase(String name);
    Optional<Material> findByNameIgnoreCaseAndCreatedByUserId(String name, String createdByUserId);
    List<Material> findByActiveTrue();
    List<Material> findByCreatedByUserIdAndActiveTrue(String createdByUserId);
}

