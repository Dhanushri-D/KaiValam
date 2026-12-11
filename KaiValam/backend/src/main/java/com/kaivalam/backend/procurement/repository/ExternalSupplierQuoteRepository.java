package com.kaivalam.backend.procurement.repository;

import com.kaivalam.backend.procurement.model.ExternalSupplierQuote;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ExternalSupplierQuoteRepository extends MongoRepository<ExternalSupplierQuote, String> {
    List<ExternalSupplierQuote> findByMaterialId(String materialId);
    List<ExternalSupplierQuote> findByEnteredByUserId(String enteredByUserId);
    List<ExternalSupplierQuote> findByMaterialIdAndEnteredByUserId(String materialId, String enteredByUserId);
}

