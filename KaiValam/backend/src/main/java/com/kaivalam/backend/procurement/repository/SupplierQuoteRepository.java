package com.kaivalam.backend.procurement.repository;

import com.kaivalam.backend.procurement.model.SupplierQuote;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface SupplierQuoteRepository extends MongoRepository<SupplierQuote, String> {
    List<SupplierQuote> findByMaterialId(String materialId);
    List<SupplierQuote> findBySupplierProfileId(String supplierProfileId);
}

