package com.kaivalam.backend.production.service;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.common.exception.BadRequestException;
import com.kaivalam.backend.common.exception.ForbiddenException;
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
import com.kaivalam.backend.product.model.Product;
import com.kaivalam.backend.product.repository.ProductRepository;
import com.kaivalam.backend.production.model.ProductionPlan;
import com.kaivalam.backend.production.model.ProductionTask;
import com.kaivalam.backend.production.model.ProductionUpdate;
import com.kaivalam.backend.production.repository.ProductionPlanRepository;
import com.kaivalam.backend.production.repository.ProductionTaskRepository;
import com.kaivalam.backend.production.repository.ProductionUpdateRepository;
import com.kaivalam.backend.quality.model.QualityInspection;
import com.kaivalam.backend.quality.repository.QualityInspectionRepository;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.user.model.Role;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductionService {

    private static final Map<String, Set<String>> ALLOWED_LIFECYCLE_TRANSITIONS = Map.of(
            "PLANNED", Set.of("WAITING_FOR_MATERIALS", "READY_FOR_PRODUCTION"),
            "WAITING_FOR_MATERIALS", Set.of("READY_FOR_PRODUCTION"),
            "READY_FOR_PRODUCTION", Set.of("IN_PROGRESS"),
            "IN_PROGRESS", Set.of("WORK_COMPLETED", "PENDING_QUALITY_INSPECTION"),
            "WORK_COMPLETED", Set.of("PENDING_QUALITY_INSPECTION"),
            "PENDING_QUALITY_INSPECTION", Set.of("QUALITY_APPROVED", "REWORK_REQUIRED", "REJECTED"),
            "REWORK_REQUIRED", Set.of("PENDING_QUALITY_INSPECTION", "QUALITY_APPROVED"),
            "QUALITY_APPROVED", Set.of("READY_FOR_PACKAGING"),
            "READY_FOR_PACKAGING", Set.of("READY_FOR_DELIVERY"),
            "READY_FOR_DELIVERY", Set.of("COMPLETED")
    );

    private final ProductionPlanRepository planRepository;
    private final ProductionTaskRepository taskRepository;
    private final ProductionUpdateRepository updateRepository;
    private final ProductRepository productRepository;
    private final ArtisanProfileRepository artisanProfileRepository;
    private final InventoryItemRepository inventoryItemRepository;
    private final InventoryTransactionRepository transactionRepository;
    private final QualityInspectionRepository qualityInspectionRepository;
    private final OrderRepository orderRepository;
    private final NotificationService notificationService;

    public ProductionPlan createPlan(
            String orderId,
            String productId,
            int requiredQty,
            LocalDate targetDate,
            String priority,
            String artisanProfileId
    ) {
        if (requiredQty <= 0) {
            throw new BadRequestException("Required quantity must be positive.");
        }
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));

        String resolvedArtisanId = artisanProfileId != null && !artisanProfileId.isBlank()
                ? artisanProfileId : product.getArtisanProfileId();

        Map<String, InventoryItem> invByMat = inventoryItemRepository.findAll().stream()
                .collect(Collectors.toMap(InventoryItem::getMaterialId, i -> i, (a, b) -> a));

        boolean hasShortage = product.getBom().stream().anyMatch(line -> {
            InventoryItem inv = invByMat.get(line.getMaterialId());
            double usable = inv != null ? inv.getUsableQty() : 0.0;
            return usable < line.getQtyPerUnit() * requiredQty;
        });

        List<String> stages = product.getWorkflowStages() != null && !product.getWorkflowStages().isEmpty()
                ? product.getWorkflowStages()
                : List.of("Raw material preparation", "Crafting", "Finishing", "Quality inspection", "Packaging");

        return planRepository.save(ProductionPlan.builder()
                .batchCode(CodeGenerator.nextCode("BAT"))
                .orderId(orderId)
                .productId(product.getId())
                .productNameSnapshot(product.getName())
                .requiredQty(requiredQty)
                .startDate(LocalDate.now())
                .targetDate(targetDate != null ? targetDate : LocalDate.now().plusDays(7))
                .priority(priority != null ? priority : "NORMAL")
                .stages(stages)
                .assignedArtisanIds(resolvedArtisanId != null ? List.of(resolvedArtisanId) : List.of())
                .status(hasShortage ? "WAITING_FOR_MATERIALS" : "READY_FOR_PRODUCTION")
                .build());
    }

    public ProductionPlan reserveAndStart(String planId) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        ProductionPlan plan = planRepository.findById(planId)
                .orElseThrow(() -> new ResourceNotFoundException("Production plan not found."));

        if (plan.isMaterialsReserved()) {
            throw new BadRequestException("Materials are already reserved for this batch.");
        }

        Product product = productRepository.findById(plan.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));

        Map<String, InventoryItem> invByMat = inventoryItemRepository.findAll().stream()
                .collect(Collectors.toMap(InventoryItem::getMaterialId, i -> i, (a, b) -> a));

        for (Product.BomLine line : product.getBom()) {
            double needed = round2(line.getQtyPerUnit() * plan.getRequiredQty());
            InventoryItem inv = invByMat.get(line.getMaterialId());
            double usable = inv != null ? inv.getUsableQty() : 0.0;
            if (usable < needed) {
                throw new BadRequestException("Insufficient " + line.getMaterialName()
                        + ": required " + needed + " " + line.getUnit() + ", usable " + usable);
            }
        }

        for (Product.BomLine line : product.getBom()) {
            double needed = round2(line.getQtyPerUnit() * plan.getRequiredQty());
            InventoryItem inv = invByMat.get(line.getMaterialId());
            inv.setReservedQty(round2(inv.getReservedQty() + needed));
            inventoryItemRepository.save(inv);

            transactionRepository.save(InventoryTransaction.builder()
                    .transactionCode(CodeGenerator.nextCode("TXN"))
                    .inventoryItemId(inv.getId())
                    .materialId(inv.getMaterialId())
                    .materialCode(inv.getMaterialCode())
                    .materialName(inv.getMaterialName())
                    .unit(inv.getUnit())
                    .type("RESERVED")
                    .quantityDelta(0.0)
                    .reservedDelta(needed)
                    .balanceAfter(inv.getAvailableQty())
                    .referenceType("PRODUCTION_BATCH")
                    .referenceCode(plan.getBatchCode())
                    .performedByUserId(current.getId())
                    .note("Reserved for " + plan.getRequiredQty() + "x " + plan.getProductNameSnapshot())
                    .build());
        }

        plan.setMaterialsReserved(true);
        plan.setStatus("IN_PROGRESS");
        plan.setCurrentStageIndex(1);
        plan.setProgressPct(15);
        ProductionPlan savedPlan = planRepository.save(plan);

        String artisanId = plan.getAssignedArtisanIds().isEmpty() ? null : plan.getAssignedArtisanIds().get(0);
        ArtisanProfile artisan = artisanId != null
                ? artisanProfileRepository.findById(artisanId).orElse(null)
                : null;

        if (artisan != null) {
            ProductionTask task = taskRepository.save(ProductionTask.builder()
                    .taskCode(CodeGenerator.nextCode("TSK"))
                    .productionPlanId(savedPlan.getId())
                    .batchCode(savedPlan.getBatchCode())
                    .orderId(savedPlan.getOrderId())
                    .artisanProfileId(artisan.getId())
                    .artisanNameSnapshot(artisan.getFullName())
                    .productId(savedPlan.getProductId())
                    .productNameSnapshot(savedPlan.getProductNameSnapshot())
                    .assignedQty(savedPlan.getRequiredQty())
                    .ratePerUnit(artisan.getPieceRateDefault() != null ? artisan.getPieceRateDefault() : new BigDecimal("25.00"))
                    .dueDate(savedPlan.getTargetDate())
                    .status("ASSIGNED")
                    .build());

            if (artisan.getUserId() != null) {
                notificationService.notifyUser(artisan.getUserId(), "ARTISAN",
                        "New Production Task " + task.getTaskCode(),
                        "Assigned " + task.getAssignedQty() + "x " + task.getProductNameSnapshot(),
                        "/artisan");
            }
        }

        if (savedPlan.getOrderId() != null) {
            orderRepository.findById(savedPlan.getOrderId()).ifPresent(ord -> {
                ord.setStatus("IN_PROGRESS");
                ord.getTimeline().add(Order.TimelineEvent.builder()
                        .status("IN_PROGRESS")
                        .timestamp(Instant.now())
                        .note("Materials reserved and batch " + savedPlan.getBatchCode() + " started")
                        .updatedByUserId(current.getId())
                        .build());
                orderRepository.save(ord);
            });
        }

        updateRepository.save(ProductionUpdate.builder()
                .productionPlanId(savedPlan.getId())
                .updatedByUserId(current.getId())
                .stageName("IN_PROGRESS")
                .completedQtyDelta(0)
                .statusSnapshot("IN_PROGRESS")
                .notes("Materials reserved and production batch started")
                .build());

        return savedPlan;
    }

    public ProductionTask updateTask(String taskId, Integer completedQty, String nextStatus, String notes) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        ProductionTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Production task not found."));

        if (current.getRole() == Role.ARTISAN) {
            ArtisanProfile artisan = artisanProfileRepository.findByUserId(current.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found."));
            if (!artisan.getId().equals(task.getArtisanProfileId())) {
                throw new ForbiddenException("You can only update your own assigned tasks.");
            }
        }

        int prevCompleted = task.getCompletedQty();
        if (completedQty != null) {
            if (completedQty < 0 || completedQty > task.getAssignedQty()) {
                throw new BadRequestException("Completed quantity must be between 0 and " + task.getAssignedQty());
            }
            task.setCompletedQty(completedQty);
        }

        String resolvedStatus = nextStatus != null ? nextStatus : task.getStatus();
        boolean submitsToQc = "WORK_COMPLETED".equals(resolvedStatus)
                || "PENDING_QUALITY_INSPECTION".equals(resolvedStatus)
                || "COMPLETED".equals(resolvedStatus);

        if (submitsToQc) {
            int submittedCount = task.getCompletedQty() > 0 ? task.getCompletedQty() : task.getAssignedQty();
            task.setCompletedQty(submittedCount);
            task.setCompletionDate(LocalDate.now());
            task.setStatus("PENDING_QUALITY_INSPECTION");
            ProductionTask savedTask = taskRepository.save(task);

            if (!qualityInspectionRepository.existsByProductionTaskIdAndStatus(savedTask.getId(), "PENDING_INSPECTION")) {
                qualityInspectionRepository.save(QualityInspection.builder()
                        .inspectionCode(CodeGenerator.nextCode("QC"))
                        .productionPlanId(savedTask.getProductionPlanId())
                        .batchCode(savedTask.getBatchCode())
                        .productionTaskId(savedTask.getId())
                        .orderId(savedTask.getOrderId())
                        .productId(savedTask.getProductId())
                        .productNameSnapshot(savedTask.getProductNameSnapshot())
                        .artisanProfileId(savedTask.getArtisanProfileId())
                        .artisanNameSnapshot(savedTask.getArtisanNameSnapshot())
                        .submittedQty(submittedCount)
                        .submissionDate(LocalDate.now())
                        .inspectionDate(LocalDate.now())
                        .status("PENDING_INSPECTION")
                        .isReworkSubmission(savedTask.isRework())
                        .parentInspectionId(savedTask.getParentInspectionId())
                        .reworkAttempt(savedTask.getReworkAttempt())
                        .build());

                notificationService.notifyRole("ADMIN",
                        "QC Queue: " + savedTask.getBatchCode(),
                        savedTask.getArtisanNameSnapshot() + " submitted " + submittedCount + "x " + savedTask.getProductNameSnapshot(),
                        "/admin");
            }

            planRepository.findById(savedTask.getProductionPlanId()).ifPresent(plan -> {
                plan.setStatus("PENDING_QUALITY_INSPECTION");
                plan.setProgressPct(Math.max(plan.getProgressPct(), 85));
                planRepository.save(plan);
            });

            if (savedTask.getOrderId() != null) {
                orderRepository.findById(savedTask.getOrderId()).ifPresent(ord -> {
                    ord.setStatus("PENDING_QUALITY_INSPECTION");
                    orderRepository.save(ord);
                });
            }

            updateRepository.save(ProductionUpdate.builder()
                    .productionPlanId(savedTask.getProductionPlanId())
                    .productionTaskId(savedTask.getId())
                    .updatedByUserId(current.getId())
                    .stageName("PENDING_QUALITY_INSPECTION")
                    .completedQtyDelta(submittedCount - prevCompleted)
                    .statusSnapshot("PENDING_QUALITY_INSPECTION")
                    .notes(notes != null ? notes : "Submitted for quality inspection")
                    .build());

            return savedTask;
        }

        task.setStatus(resolvedStatus);
        return taskRepository.save(task);
    }

    public ProductionPlan advanceLifecycle(String planId, String nextStatus) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        ProductionPlan plan = planRepository.findById(planId)
                .orElseThrow(() -> new ResourceNotFoundException("Production plan not found."));

        Set<String> allowed = ALLOWED_LIFECYCLE_TRANSITIONS.getOrDefault(plan.getStatus(), Set.of());
        if (!allowed.contains(nextStatus)) {
            throw new BadRequestException("Invalid production transition from " + plan.getStatus() + " to " + nextStatus);
        }

        if (List.of("READY_FOR_PACKAGING", "READY_FOR_DELIVERY", "COMPLETED").contains(nextStatus)
                && plan.getApprovedQty() <= 0) {
            throw new BadRequestException("Cannot advance to packaging or delivery before quality inspection approval.");
        }

        plan.setStatus(nextStatus);
        if ("READY_FOR_PACKAGING".equals(nextStatus)) plan.setProgressPct(94);
        if ("READY_FOR_DELIVERY".equals(nextStatus)) plan.setProgressPct(98);
        if ("COMPLETED".equals(nextStatus)) plan.setProgressPct(100);
        ProductionPlan saved = planRepository.save(plan);

        if (saved.getOrderId() != null) {
            orderRepository.findById(saved.getOrderId()).ifPresent(ord -> {
                String ordStatus = "COMPLETED".equals(nextStatus) ? "DELIVERED" : nextStatus;
                ord.setStatus(ordStatus);
                ord.getTimeline().add(Order.TimelineEvent.builder()
                        .status(ordStatus)
                        .timestamp(Instant.now())
                        .note("Batch " + saved.getBatchCode() + " moved to " + nextStatus)
                        .updatedByUserId(current.getId())
                        .build());
                orderRepository.save(ord);
            });
        }

        return saved;
    }

    private double round2(double v) {
        return Math.round(v * 100.0) / 100.0;
    }
}

