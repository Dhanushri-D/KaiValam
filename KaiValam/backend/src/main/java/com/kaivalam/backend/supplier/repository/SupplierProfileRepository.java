package com.kaivalam.backend.supplier.repository;

import com.kaivalam.backend.supplier.model.SupplierProfile;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface SupplierProfileRepository extends MongoRepository<SupplierProfile, String> {
    Optional<SupplierProfile> findByUserId(String userId);
    Optional<SupplierProfile> findBySupplierCode(String supplierCode);
    List<SupplierProfile> findByActiveTrue();
}

