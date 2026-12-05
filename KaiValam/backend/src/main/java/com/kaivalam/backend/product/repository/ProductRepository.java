package com.kaivalam.backend.product.repository;

import com.kaivalam.backend.product.model.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends MongoRepository<Product, String> {
    Optional<Product> findByProductCode(String productCode);
    List<Product> findByArtisanProfileId(String artisanProfileId);
    Page<Product> findByIsAvailableTrue(Pageable pageable);
    Page<Product> findByCategoryNameIgnoreCaseAndIsAvailableTrue(String categoryName, Pageable pageable);
    long countByIsAvailableTrue();
}

