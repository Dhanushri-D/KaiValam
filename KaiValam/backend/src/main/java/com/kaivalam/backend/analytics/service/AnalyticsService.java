package com.kaivalam.backend.analytics.service;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.inventory.model.InventoryItem;
import com.kaivalam.backend.inventory.repository.InventoryItemRepository;
import com.kaivalam.backend.procurement.dto.SupplierComparisonRow;
import com.kaivalam.backend.procurement.model.PurchaseOrder;
import com.kaivalam.backend.procurement.repository.PurchaseOrderRepository;
import com.kaivalam.backend.procurement.service.ProcurementService;
import com.kaivalam.backend.production.model.ProductionPlan;
import com.kaivalam.backend.production.model.ProductionTask;
import com.kaivalam.backend.production.repository.ProductionPlanRepository;
import com.kaivalam.backend.production.repository.ProductionTaskRepository;
import com.kaivalam.backend.quality.model.QualityInspection;
import com.kaivalam.backend.quality.repository.QualityInspectionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final InventoryItemRepository inventoryRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final ProductionPlanRepository productionPlanRepository;
    private final ProductionTaskRepository productionTaskRepository;
    private final QualityInspectionRepository qualityInspectionRepository;
    private final ArtisanProfileRepository artisanProfileRepository;
    private final ProcurementService procurementService;

    public Map<String, Object> buildOperationalReports() {
        List<PurchaseOrder> pos = purchaseOrderRepository.findAll();
        BigDecimal registeredSpend = pos.stream()
                .filter(p -> "REGISTERED".equals(p.getSupplierSourceType()) && !"CANCELLED".equals(p.getStatus()))
                .map(p -> p.getTotalCost() != null ? p.getTotalCost() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal externalSpend = pos.stream()
                .filter(p -> "EXTERNAL".equals(p.getSupplierSourceType()) && !"CANCELLED".equals(p.getStatus()))
                .map(p -> p.getTotalCost() != null ? p.getTotalCost() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<QualityInspection> inspections = qualityInspectionRepository.findAll();
        int totalInspected = inspections.stream().mapToInt(QualityInspection::getInspectedQty).sum();
        int totalPassed = inspections.stream().mapToInt(QualityInspection::getPassedQty).sum();
        double passRate = totalInspected > 0 ? Math.round(((double) totalPassed / totalInspected) * 1000.0) / 10.0 : 100.0;

        Map<String, Integer> defectCounts = new LinkedHashMap<>();
        for (QualityInspection qi : inspections) {
            if (qi.getRejectedQty() > 0 && qi.getDefectCategory() != null) {
                defectCounts.merge(qi.getDefectCategory(), qi.getRejectedQty(), Integer::sum);
            }
        }

        return Map.of(
                "registeredProcurementSpend", registeredSpend,
                "externalProcurementSpend", externalSpend,
                "totalInspectedUnits", totalInspected,
                "totalPassedUnits", totalPassed,
                "qualityPassRatePct", passRate,
                "defectBreakdown", defectCounts
        );
    }

    /**
     * Rule-based operational insights computed strictly from live MongoDB collections.
     * Explicitly labeled rule-based (not an external generative LLM).
     */
    public Map<String, Object> buildRuleBasedInsights() {
        List<Map<String, String>> insights = new ArrayList<>();

        List<InventoryItem> lowStock = inventoryRepository.findAll().stream()
                .filter(i -> i.getUsableQty() <= i.getReorderLevel())
                .toList();
        if (!lowStock.isEmpty()) {
            String names = lowStock.stream()
                    .map(i -> i.getMaterialName() + " (" + i.getUsableQty() + " " + i.getUnit() + ")")
                    .limit(4)
                    .reduce((a, b) -> a + ", " + b)
                    .orElse("");
            insights.add(Map.of(
                    "category", "INVENTORY",
                    "severity", "WARNING",
                    "message", lowStock.size() + " material(s) at or below reorder threshold: " + names
            ));

            InventoryItem firstShort = lowStock.get(0);
            double suggestedOrderQty = Math.max(5.0, firstShort.getReorderLevel() * 2 - firstShort.getUsableQty());
            List<SupplierComparisonRow> quotes = procurementService.compareQuotes(firstShort.getMaterialId(), suggestedOrderQty);
            if (!quotes.isEmpty()) {
                SupplierComparisonRow top = quotes.get(0);
                insights.add(Map.of(
                        "category", "PROCUREMENT",
                        "severity", "INFO",
                        "message", "Lowest landed quote for " + suggestedOrderQty + " " + firstShort.getUnit()
                                + " " + firstShort.getMaterialName() + ": " + top.getSupplierName()
                                + " (" + top.getSupplierSourceType() + ") at total " + top.getTotalLandedCost()
                ));
            }
        }

        List<ProductionPlan> waitingBatches = productionPlanRepository.findByStatus("WAITING_FOR_MATERIALS");
        if (!waitingBatches.isEmpty()) {
            insights.add(Map.of(
                    "category", "PRODUCTION",
                    "severity", "WARNING",
                    "message", waitingBatches.size() + " production batch(es) blocked waiting for materials."
            ));
        }

        long overdueBatches = productionPlanRepository.findAll().stream()
                .filter(p -> !"COMPLETED".equals(p.getStatus()) && p.getTargetDate() != null && p.getTargetDate().isBefore(LocalDate.now()))
                .count();
        if (overdueBatches > 0) {
            insights.add(Map.of(
                    "category", "DELAY",
                    "severity", "ALERT",
                    "message", overdueBatches + " active production batch(es) have passed their target completion date."
            ));
        }

        List<QualityInspection> failedQc = qualityInspectionRepository.findAll().stream()
                .filter(q -> q.getRejectedQty() > 0)
                .toList();
        if (!failedQc.isEmpty()) {
            String topDefect = failedQc.stream()
                    .map(QualityInspection::getDefectCategory)
                    .filter(Objects::nonNull)
                    .findFirst()
                    .orElse("Uneven Finishing");
            insights.add(Map.of(
                    "category", "QUALITY",
                    "severity", "INFO",
                    "message", failedQc.size() + " inspection(s) recorded rejections; recent defect category: " + topDefect + "."
            ));
        }

        List<ArtisanProfile> artisans = artisanProfileRepository.findAll();
        List<ProductionTask> openTasks = productionTaskRepository.findAll().stream()
                .filter(t -> !"COMPLETED".equals(t.getStatus()))
                .toList();
        if (!artisans.isEmpty()) {
            Set<String> busyIds = new HashSet<>();
            openTasks.forEach(t -> busyIds.add(t.getArtisanProfileId()));
            long idleCount = artisans.stream().filter(a -> !busyIds.contains(a.getId())).count();
            insights.add(Map.of(
                    "category", "WORKLOAD",
                    "severity", "INFO",
                    "message", openTasks.size() + " active artisan task(s) in flight; " + idleCount + " of " + artisans.size() + " artisan(s) have open capacity."
            ));
        }

        return Map.of(
                "engineMode", "RULE_BASED_BACKEND_ANALYTICS",
                "disclaimer", "Generated deterministically from live MongoDB ERP data (no external LLM call).",
                "insights", insights
        );
    }

    public Map<String, Object> answerRuleBasedPrompt(String query) {
        String lower = query == null ? "" : query.toLowerCase(Locale.ROOT);
        Map<String, Object> snapshot = buildRuleBasedInsights();
        @SuppressWarnings("unchecked")
        List<Map<String, String>> insights = (List<Map<String, String>>) snapshot.get("insights");

        String reply;
        if (lower.contains("short") || lower.contains("stock") || lower.contains("material")) {
            reply = insights.stream()
                    .filter(i -> "INVENTORY".equals(i.get("category")))
                    .map(i -> i.get("message"))
                    .findFirst()
                    .orElse("All tracked materials are currently above their reorder levels.");
        } else if (lower.contains("supplier") || lower.contains("price") || lower.contains("procure")) {
            reply = insights.stream()
                    .filter(i -> "PROCUREMENT".equals(i.get("category")))
                    .map(i -> i.get("message"))
                    .findFirst()
                    .orElse("Open Supplier Price Comparison to compare registered and external quotes for any material.");
        } else if (lower.contains("quality") || lower.contains("defect") || lower.contains("rework")) {
            reply = insights.stream()
                    .filter(i -> "QUALITY".equals(i.get("category")))
                    .map(i -> i.get("message"))
                    .findFirst()
                    .orElse("No quality rejections recorded yet.");
        } else if (lower.contains("delay") || lower.contains("production") || lower.contains("batch")) {
            reply = insights.stream()
                    .filter(i -> "PRODUCTION".equals(i.get("category")) || "DELAY".equals(i.get("category")))
                    .map(i -> i.get("message"))
                    .reduce((a, b) -> a + " | " + b)
                    .orElse("No blocked or overdue production batches detected.");
        } else {
            reply = insights.stream()
                    .map(i -> "[" + i.get("category") + "] " + i.get("message"))
                    .reduce((a, b) -> a + " • " + b)
                    .orElse("Cluster operations are healthy.");
        }

        return Map.of(
                "engineMode", "RULE_BASED_BACKEND_ANALYTICS",
                "reply", "[Rule-Based Insight] " + reply,
                "insights", insights
        );
    }
}

