package com.kaivalam.backend.quality.service;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.audit.service.AuditService;
import com.kaivalam.backend.common.exception.BadRequestException;
import com.kaivalam.backend.common.exception.ConflictException;
import com.kaivalam.backend.common.exception.ResourceNotFoundException;
import com.kaivalam.backend.common.util.CodeGenerator;
import com.kaivalam.backend.common.util.SecurityUtils;
import com.kaivalam.backend.inventory.model.InventoryItem;
import com.kaivalam.backend.inventory.model.InventoryTransaction;
import com.kaivalam.backend.inventory.repository.InventoryItemRepository;
import com.kaivalam.backend.inventory.repository.InventoryTransactionRepository;
import com.kaivalam.backend.notification.service.NotificationService;
import com.kaivalam.backend.order.model.Order;
import com.kaivalam.backend.order.repository.OrderRepository;
import com.kaivalam.backend.payment.model.ArtisanPayment;
import com.kaivalam.backend.payment.repository.ArtisanPaymentRepository;
import com.kaivalam.backend.product.model.Product;
import com.kaivalam.backend.product.repository.ProductRepository;
import com.kaivalam.backend.production.model.ProductionPlan;
import com.kaivalam.backend.production.model.ProductionTask;
import com.kaivalam.backend.production.repository.ProductionPlanRepository;
import com.kaivalam.backend.production.repository.ProductionTaskRepository;
import com.kaivalam.backend.quality.model.QualityInspection;
import com.kaivalam.backend.quality.model.ReworkTask;
import com.kaivalam.backend.quality.repository.QualityInspectionRepository;
import com.kaivalam.backend.quality.repository.ReworkTaskRepository;
import com.kaivalam.backend.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class QualityService {

    private final QualityInspectionRepository inspectionRepository;
    private final ReworkTaskRepository reworkTaskRepository;
    private final ProductionPlanRepository planRepository;
    private final ProductionTaskRepository taskRepository;
    private final ArtisanProfileRepository artisanProfileRepository;
    private final ProductRepository productRepository;
    private final InventoryItemRepository inventoryItemRepository;
    private final InventoryTransactionRepository transactionRepository;
    private final ArtisanPaymentRepository artisanPaymentRepository;
    private final OrderRepository orderRepository;
    private final NotificationService notificationService;
    private final AuditService auditService;

    public QualityInspection submitInspectionResult(
            String inspectionId,
            int inspectedQty,
            int passedQty,
            int rejectedQty,
            List<QualityInspection.DefectEntry> defects,
            String remarks,
            List<String> evidenceImageUrls,
            LocalDate inspectionDate,
            String failAction,
            String reworkArtisanProfileId
    ) {
        UserPrincipal inspector = SecurityUtils.requireCurrentUser();
        QualityInspection inspection = inspectionRepository.findById(inspectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Quality inspection record not found."));

        if (!"PENDING_INSPECTION".equals(inspection.getStatus())) {
            throw new ConflictException("This inspection record is already finalized and cannot be overwritten. Resubmissions create a new inspection record.");
        }

        if (inspectedQty <= 0 || passedQty < 0 || rejectedQty < 0) {
            throw new BadRequestException("Inspection quantities must be non-negative and inspectedQty must be positive.");
        }
        if (passedQty + rejectedQty != inspectedQty) {
            throw new BadRequestException("passedQty + rejectedQty must equal inspectedQty.");
        }
        if (inspectedQty > inspection.getSubmittedQty()) {
            throw new BadRequestException("inspectedQty cannot exceed submittedQty (" + inspection.getSubmittedQty() + ").");
        }

        String qcStatus;
        if (rejectedQty == 0) {
            qcStatus = "QUALITY_APPROVED";
        } else if (passedQty > 0) {
            qcStatus = "PARTIALLY_PASSED";
        } else if ("REJECTED".equalsIgnoreCase(failAction)) {
            qcStatus = "REJECTED";
        } else {
            qcStatus = "REWORK_REQUIRED";
        }

        String primaryDefect = (defects != null && !defects.isEmpty())
                ? defects.get(0).getCategory()
                : (rejectedQty > 0 ? "Uneven Finishing" : "None");

        String finalRemarks = (remarks != null && !remarks.isBlank())
                ? remarks.trim()
                : (rejectedQty == 0
                    ? "All inspected units passed cluster quality standards."
                    : passedQty + " approved; " + rejectedQty + " rejected (" + primaryDefect + ").");

        inspection.setInspectorUserId(inspector.getId());
        inspection.setInspectedQty(inspectedQty);
        inspection.setPassedQty(passedQty);
        inspection.setRejectedQty(rejectedQty);
        inspection.setDefects(defects != null ? defects : List.of());
        inspection.setDefectCategory(primaryDefect);
        inspection.setRemarks(finalRemarks);
        if (evidenceImageUrls != null) inspection.setEvidenceImageUrls(evidenceImageUrls);
        inspection.setInspectionDate(inspectionDate != null ? inspectionDate : LocalDate.now());
        inspection.setStatus(qcStatus);
        QualityInspection savedInspection = inspectionRepository.save(inspection);

        ProductionPlan plan = planRepository.findById(savedInspection.getProductionPlanId()).orElse(null);
        ProductionTask task = savedInspection.getProductionTaskId() != null
                ? taskRepository.findById(savedInspection.getProductionTaskId()).orElse(null)
                : null;

        // Consume BOM materials ONLY for newly approved passedQty
        if (passedQty > 0 && savedInspection.getProductId() != null) {
            productRepository.findById(savedInspection.getProductId()).ifPresent(prod -> {
                for (Product.BomLine line : prod.getBom()) {
                    double consumed = Math.round(line.getQtyPerUnit() * passedQty * 100.0) / 100.0;
                    inventoryItemRepository.findByMaterialId(line.getMaterialId()).ifPresent(inv -> {
                        inv.setAvailableQty(Math.max(0.0, Math.round((inv.getAvailableQty() - consumed) * 100.0) / 100.0));
                        inv.setReservedQty(Math.max(0.0, Math.round((inv.getReservedQty() - consumed) * 100.0) / 100.0));
                        inventoryItemRepository.save(inv);

                        transactionRepository.save(InventoryTransaction.builder()
                                .transactionCode(CodeGenerator.nextCode("TXN"))
                                .inventoryItemId(inv.getId())
                                .materialId(inv.getMaterialId())
                                .materialCode(inv.getMaterialCode())
                                .materialName(inv.getMaterialName())
                                .unit(inv.getUnit())
                                .type("CONSUMED")
                                .quantityDelta(-consumed)
                                .reservedDelta(-consumed)
                                .balanceAfter(inv.getAvailableQty())
                                .referenceType("QUALITY_INSPECTION")
                                .referenceCode(savedInspection.getInspectionCode())
                                .performedByUserId(inspector.getId())
                                .note("Consumed for " + passedQty + " QC-approved units")
                                .build());
                    });
                }
            });
        }

        if (task != null) {
            task.setAcceptedQty(passedQty);
            task.setRejectedQty(rejectedQty);
            task.setStatus("COMPLETED");
            taskRepository.save(task);
        }

        // Create rework task for rejected units unless permanently rejected
        boolean createRework = rejectedQty > 0 && !"REJECTED".equals(qcStatus);
        if (createRework) {
            String targetArtisanId = (reworkArtisanProfileId != null && !reworkArtisanProfileId.isBlank())
                    ? reworkArtisanProfileId
                    : savedInspection.getArtisanProfileId();
            ArtisanProfile reworkArtisan = artisanProfileRepository.findById(targetArtisanId)
                    .orElse(null);

            BigDecimal rate = task != null && task.getRatePerUnit() != null
                    ? task.getRatePerUnit()
                    : (reworkArtisan != null && reworkArtisan.getPieceRateDefault() != null
                        ? reworkArtisan.getPieceRateDefault()
                        : new BigDecimal("25.00"));

            ProductionTask reworkProdTask = taskRepository.save(ProductionTask.builder()
                    .taskCode(CodeGenerator.nextCode("TSK"))
                    .productionPlanId(savedInspection.getProductionPlanId())
                    .batchCode(savedInspection.getBatchCode())
                    .orderId(savedInspection.getOrderId())
                    .artisanProfileId(targetArtisanId)
                    .artisanNameSnapshot(reworkArtisan != null ? reworkArtisan.getFullName() : savedInspection.getArtisanNameSnapshot())
                    .productId(savedInspection.getProductId())
                    .productNameSnapshot(savedInspection.getProductNameSnapshot())
                    .assignedQty(rejectedQty)
                    .ratePerUnit(rate)
                    .dueDate(LocalDate.now().plusDays(3))
                    .status("REWORK_REQUIRED")
                    .isRework(true)
                    .parentInspectionId(savedInspection.getId())
                    .reworkAttempt(savedInspection.getReworkAttempt() + 1)
                    .reworkReason(primaryDefect)
                    .reworkNotes(finalRemarks)
                    .build());

            reworkTaskRepository.save(ReworkTask.builder()
                    .reworkCode(CodeGenerator.nextCode("RWK"))
                    .productionPlanId(savedInspection.getProductionPlanId())
                    .batchCode(savedInspection.getBatchCode())
                    .productionTaskId(reworkProdTask.getId())
                    .sourceInspectionId(savedInspection.getId())
                    .artisanProfileId(targetArtisanId)
                    .artisanNameSnapshot(reworkProdTask.getArtisanNameSnapshot())
                    .productNameSnapshot(savedInspection.getProductNameSnapshot())
                    .rejectedQty(rejectedQty)
                    .defectCategory(primaryDefect)
                    .defectDescription(finalRemarks)
                    .inspectorRemarks(finalRemarks)
                    .reworkAttempt(savedInspection.getReworkAttempt() + 1)
                    .dueDate(LocalDate.now().plusDays(3))
                    .status("OPEN")
                    .build());

            if (reworkArtisan != null && reworkArtisan.getUserId() != null) {
                notificationService.notifyUser(reworkArtisan.getUserId(), "ARTISAN",
                        "Rework Required (" + rejectedQty + " units)",
                        savedInspection.getBatchCode() + ": " + primaryDefect,
                        "/artisan");
            }
        }

        // Update Production Plan & Order
        int newApprovedTotal = (plan != null ? plan.getApprovedQty() : 0) + passedQty;
        if (plan != null) {
            boolean allApproved = newApprovedTotal >= plan.getRequiredQty();
            String nextPlanStatus = "REJECTED".equals(qcStatus) && newApprovedTotal == 0
                    ? "REJECTED"
                    : createRework
                    ? "REWORK_REQUIRED"
                    : allApproved || passedQty > 0
                    ? "READY_FOR_PACKAGING"
                    : "QUALITY_APPROVED";
            plan.setApprovedQty(newApprovedTotal);
            plan.setRejectedQty(rejectedQty);
            plan.setStatus(nextPlanStatus);
            plan.setProgressPct("READY_FOR_PACKAGING".equals(nextPlanStatus) ? 94 : 78);
            planRepository.save(plan);

            if (plan.getOrderId() != null) {
                orderRepository.findById(plan.getOrderId()).ifPresent(ord -> {
                    String ordStatus = "REJECTED".equals(nextPlanStatus)
                            ? "CANCELLED"
                            : createRework
                            ? "REWORK_REQUIRED"
                            : "READY_FOR_PACKAGING";
                    ord.setStatus(ordStatus);
                    ord.getTimeline().add(Order.TimelineEvent.builder()
                            .status(ordStatus)
                            .timestamp(Instant.now())
                            .note("QC " + savedInspection.getInspectionCode() + ": " + passedQty + " passed, " + rejectedQty + " rejected")
                            .updatedByUserId(inspector.getId())
                            .build());
                    orderRepository.save(ord);
                });
            }
        }

        // Generate Artisan Payment strictly from accepted passedQty (never rejectedQty), guarded against duplicates
        if (passedQty > 0 && artisanPaymentRepository.findByQualityInspectionId(savedInspection.getId()).isEmpty()) {
            ArtisanProfile artisan = artisanProfileRepository.findById(savedInspection.getArtisanProfileId()).orElse(null);
            BigDecimal rate = task != null && task.getRatePerUnit() != null
                    ? task.getRatePerUnit()
                    : (artisan != null && artisan.getPieceRateDefault() != null
                        ? artisan.getPieceRateDefault()
                        : new BigDecimal("25.00"));
            BigDecimal gross = rate.multiply(BigDecimal.valueOf(passedQty));
            String method = artisan != null ? artisan.getPaymentMethod() : "PIECE_RATE";

            artisanPaymentRepository.save(ArtisanPayment.builder()
                    .paymentCode(CodeGenerator.nextCode("PAY"))
                    .artisanProfileId(savedInspection.getArtisanProfileId())
                    .artisanNameSnapshot(savedInspection.getArtisanNameSnapshot())
                    .productionPlanId(savedInspection.getProductionPlanId())
                    .batchCode(savedInspection.getBatchCode())
                    .qualityInspectionId(savedInspection.getId())
                    .inspectionCode(savedInspection.getInspectionCode())
                    .paymentMethod(method)
                    .workCompletedLabel(savedInspection.getBatchCode() + " QC (" + savedInspection.getInspectionCode()
                            + "): " + passedQty + " accepted (" + rejectedQty + " rejected excluded)")
                    .acceptedQty(passedQty)
                    .rejectedQtyExcluded(rejectedQty)
                    .rate(rate)
                    .grossEarnings(gross)
                    .status("PENDING")
                    .paymentDate(LocalDate.now())
                    .build());
        }

        auditService.log(inspector.getId(), inspector.getRole().name(), "QUALITY_INSPECTION_RECORDED",
                "QualityInspection", savedInspection.getId(),
                "Status=" + qcStatus + ", passed=" + passedQty + ", rejected=" + rejectedQty, null);

        return savedInspection;
    }
}

