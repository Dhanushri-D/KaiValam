package com.kaivalam.backend.procurement.repository;

import com.kaivalam.backend.procurement.model.SupplierMaterialListing;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface SupplierMaterialListingRepository extends MongoRepository<SupplierMaterialListing, String> {
    List<SupplierMaterialListing> findBySupplierProfileId(String supplierProfileId);
    List<SupplierMaterialListing> findByMaterialIdAndActiveTrue(String materialId);
    Optional<SupplierMaterialListing> findBySupplierProfileIdAndMaterialId(String supplierProfileId, String materialId);
}

