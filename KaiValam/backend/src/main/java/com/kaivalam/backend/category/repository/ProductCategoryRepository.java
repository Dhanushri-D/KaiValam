package com.kaivalam.backend.category.repository;

import com.kaivalam.backend.category.model.ProductCategory;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ProductCategoryRepository extends MongoRepository<ProductCategory, String> {
    Optional<ProductCategory> findBySlug(String slug);
    Optional<ProductCategory> findByNameIgnoreCase(String name);
    List<ProductCategory> findByActiveTrueOrderByDisplayOrderAsc();
}

