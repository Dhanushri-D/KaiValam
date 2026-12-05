package com.kaivalam.backend.procurement.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Builder
public class SupplierComparisonRow {
    private final String quoteId;
    private final String quoteCode;
    private final String supplierSourceType; // REGISTERED | EXTERNAL
    private final String supplierProfileId;
    private final String supplierName;
    private final String contactNumber;
    private final String location;
    private final String materialId;
    private final String materialName;
    private final String unit;
    private final double requestedQty;
    private final BigDecimal unitPrice;
    private final BigDecimal effectiveUnitPrice;
    private final BigDecimal materialCost;
    private final BigDecimal deliveryCharge;
    private final BigDecimal totalLandedCost;
    private final double availableQty;
    private final String qualityGrade;
    private final int deliveryDays;
    private final LocalDate expectedDeliveryDate;
    private final double reliabilityScore;
    private final boolean sufficientStock;
    private final String notes;
}

