package com.kaivalam.backend.config.seed;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.attendance.model.AttendanceRecord;
import com.kaivalam.backend.attendance.repository.AttendanceRecordRepository;
import com.kaivalam.backend.customer.model.CustomerProfile;
import com.kaivalam.backend.inventory.model.Material;
import com.kaivalam.backend.notification.model.AppNotification;
import com.kaivalam.backend.notification.repository.NotificationRepository;
import com.kaivalam.backend.order.model.Order;
import com.kaivalam.backend.order.model.OrderItem;
import com.kaivalam.backend.order.repository.OrderItemRepository;
import com.kaivalam.backend.order.repository.OrderRepository;
import com.kaivalam.backend.payment.model.ArtisanPayment;
import com.kaivalam.backend.payment.repository.ArtisanPaymentRepository;
import com.kaivalam.backend.procurement.model.GoodsReceipt;
import com.kaivalam.backend.procurement.model.PurchaseOrder;
import com.kaivalam.backend.procurement.model.PurchaseRequest;
import com.kaivalam.backend.procurement.repository.GoodsReceiptRepository;
import com.kaivalam.backend.procurement.repository.PurchaseOrderRepository;
import com.kaivalam.backend.procurement.repository.PurchaseRequestRepository;
import com.kaivalam.backend.product.model.Product;
import com.kaivalam.backend.production.model.ProductionPlan;
import com.kaivalam.backend.production.model.ProductionTask;
import com.kaivalam.backend.production.model.ProductionUpdate;
import com.kaivalam.backend.production.repository.ProductionPlanRepository;
import com.kaivalam.backend.production.repository.ProductionTaskRepository;
import com.kaivalam.backend.production.repository.ProductionUpdateRepository;
import com.kaivalam.backend.quality.model.QualityInspection;
import com.kaivalam.backend.quality.model.ReworkTask;
import com.kaivalam.backend.quality.repository.QualityInspectionRepository;
import com.kaivalam.backend.quality.repository.ReworkTaskRepository;
import com.kaivalam.backend.review.model.Review;
import com.kaivalam.backend.review.repository.ReviewRepository;
import com.kaivalam.backend.supplier.model.SupplierProfile;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class DemoOrderSeeder {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PurchaseRequestRepository purchaseRequestRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final GoodsReceiptRepository goodsReceiptRepository;
    private final ProductionPlanRepository productionPlanRepository;
    private final ProductionTaskRepository productionTaskRepository;
    private final ProductionUpdateRepository productionUpdateRepository;
    private final QualityInspectionRepository qualityInspectionRepository;
    private final ReworkTaskRepository reworkTaskRepository;
    private final ArtisanPaymentRepository artisanPaymentRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final ReviewRepository reviewRepository;
    private final NotificationRepository notificationRepository;

    public void seed(
            DemoUserSeeder.SeededUsersContext users,
            Map<String, Material> materials,
            Map<String, Product> products
    ) {
        ArtisanProfile art1 = users.artisansByCode().get("ART-DEMO-001");
        ArtisanProfile art2 = users.artisansByCode().get("ART-DEMO-002");
        ArtisanProfile art3 = users.artisansByCode().get("ART-DEMO-003");
        CustomerProfile cust1 = users.customersByCode().get("CUST-DEMO-001");
        CustomerProfile cust2 = users.customersByCode().get("CUST-DEMO-002");
        SupplierProfile sup1 = users.suppliersByCode().get("SUP-DEMO-001");
        SupplierProfile sup2 = users.suppliersByCode().get("SUP-DEMO-002");

        Product bangles = products.get("PRD-SEED-001");
        Product aari = products.get("PRD-SEED-002");
        Product crochet = products.get("PRD-SEED-003");
        Product jewellery = products.get("PRD-SEED-006");
        Product basket = products.get("PRD-SEED-007");

        // 1. Orders & OrderItems
        Order ord1 = ensureOrder(
                "ORD-SEED-001", cust1, art1, bangles, "Peacock Teal & Gold", 20, "DELIVERED", "PAID", 6
        );
        Order ord2 = ensureOrder(
                "ORD-SEED-002", cust2, art3, aari, "Crimson Gold Bridal", 12, "IN_PRODUCTION", "PENDING", 2
        );
        Order ord3 = ensureOrder(
                "ORD-SEED-003", cust1, art2, basket, "Natural Smoked Cane", 10, "NEW", "PENDING", 0
        );

        // 2. MRP Purchase Requests
        Material silkMat = materials.get("MAT-SEED-001");
        Material zariMat = materials.get("MAT-SEED-005");
        ensurePurchaseRequest("PR-SEED-001", ord1, bangles, 20, silkMat, 10.0, "PO_CREATED", users.adminUser().getId());
        ensurePurchaseRequest("PR-SEED-002", ord2, aari, 12, zariMat, 7.2, "SHORTAGE_DETECTED", users.adminUser().getId());

        // 3. Purchase Orders & Goods Receipt
        PurchaseOrder po1 = purchaseOrderRepository.findByPoCode("PO-SEED-001")
                .orElseGet(() -> purchaseOrderRepository.save(PurchaseOrder.builder()
                        .poCode("PO-SEED-001")
                        .materialId(silkMat.getId())
                        .materialCode(silkMat.getMaterialCode())
                        .materialNameSnapshot(silkMat.getName())
                        .unit(silkMat.getUnit())
                        .supplierSourceType("REGISTERED")
                        .supplierProfileId(sup1.getId())
                        .supplierNameSnapshot(sup1.getBusinessName())
                        .supplierContactSnapshot(sup1.getPhone())
                        .orderedQty(25)
                        .receivedQty(25)
                        .acceptedQty(23)
                        .rejectedQty(2)
                        .unitPrice(new BigDecimal("58.00"))
                        .deliveryCharge(new BigDecimal("40.00"))
                        .totalCost(new BigDecimal("1490.00"))
                        .orderDate(LocalDate.now().minusDays(7))
                        .expectedDate(LocalDate.now().minusDays(5))
                        .status("RECEIVED")
                        .paymentStatus("PAID")
                        .createdByUserId(users.adminUser().getId())
                        .build()));

        if (purchaseOrderRepository.findByPoCode("PO-SEED-002").isEmpty()) {
            purchaseOrderRepository.save(PurchaseOrder.builder()
                    .poCode("PO-SEED-002")
                    .materialId(zariMat.getId())
                    .materialCode(zariMat.getMaterialCode())
                    .materialNameSnapshot(zariMat.getName())
                    .unit(zariMat.getUnit())
                    .supplierSourceType("REGISTERED")
                    .supplierProfileId(sup2.getId())
                    .supplierNameSnapshot(sup2.getBusinessName())
                    .supplierContactSnapshot(sup2.getPhone())
                    .orderedQty(15)
                    .unitPrice(new BigDecimal("162.00"))
                    .deliveryCharge(new BigDecimal("30.00"))
                    .totalCost(new BigDecimal("2460.00"))
                    .orderDate(LocalDate.now().minusDays(1))
                    .expectedDate(LocalDate.now().plusDays(2))
                    .status("ORDERED")
                    .paymentStatus("PENDING")
                    .createdByUserId(users.adminUser().getId())
                    .build());
        }

        if (goodsReceiptRepository.findByIdempotencyKey("seed-grn-001").isEmpty()) {
            goodsReceiptRepository.save(GoodsReceipt.builder()
                    .grnCode("GRN-SEED-001")
                    .purchaseOrderId(po1.getId())
                    .poCode(po1.getPoCode())
                    .materialId(silkMat.getId())
                    .receivedQty(25)
                    .acceptedQty(23)
                    .rejectedQty(2)
                    .actualUnitPrice(new BigDecimal("58.00"))
                    .invoiceRef("INV-KOVAI-2026-011")
                    .notes("23 cones accepted in A+ shade check; 2 spools returned for dye variation")
                    .verifiedByUserId(users.adminUser().getId())
                    .idempotencyKey("seed-grn-001")
                    .receivedAt(Instant.now().minus(5, ChronoUnit.DAYS))
                    .build());
        }

        // 4. Production Plans, Tasks, Updates
        ProductionPlan batch1 = productionPlanRepository.findByBatchCode("BATCH-SEED-001")
                .orElseGet(() -> productionPlanRepository.save(ProductionPlan.builder()
                        .batchCode("BATCH-SEED-001")
                        .orderId(ord1.getId())
                        .orderCode(ord1.getOrderCode())
                        .productId(bangles.getId())
                        .productNameSnapshot(bangles.getName())
                        .requiredQty(20)
                        .approvedQty(18)
                        .rejectedQty(2)
                        .startDate(LocalDate.now().minusDays(6))
                        .targetDate(LocalDate.now().minusDays(1))
                        .materialsReserved(true)
                        .priority("HIGH")
                        .stages(bangles.getWorkflowStages())
                        .currentStageIndex(3)
                        .progressPct(100)
                        .assignedArtisanIds(List.of(art1.getId()))
                        .status("COMPLETED")
                        .build()));

        ProductionPlan batch2 = productionPlanRepository.findByBatchCode("BATCH-SEED-002")
                .orElseGet(() -> productionPlanRepository.save(ProductionPlan.builder()
                        .batchCode("BATCH-SEED-002")
                        .orderId(ord2.getId())
                        .orderCode(ord2.getOrderCode())
                        .productId(aari.getId())
                        .productNameSnapshot(aari.getName())
                        .requiredQty(12)
                        .approvedQty(8)
                        .rejectedQty(0)
                        .startDate(LocalDate.now().minusDays(2))
                        .targetDate(LocalDate.now().plusDays(4))
                        .materialsReserved(true)
                        .priority("NORMAL")
                        .stages(aari.getWorkflowStages())
                        .currentStageIndex(2)
                        .progressPct(67)
                        .assignedArtisanIds(List.of(art3.getId()))
                        .status("IN_PROGRESS")
                        .build()));

        ProductionTask task1 = ensureTask(
                "TASK-SEED-001", batch1, ord1, art1, bangles,
                20, 20, 18, 2, new BigDecimal("45.00"),
                LocalDate.now().minusDays(1), LocalDate.now().minusDays(2), "QC_APPROVED"
        );
        ProductionTask task2 = ensureTask(
                "TASK-SEED-002", batch2, ord2, art3, aari,
                12, 8, 8, 0, new BigDecimal("320.00"),
                LocalDate.now().plusDays(3), null, "IN_PROGRESS"
        );
        ProductionTask task3 = ensureTask(
                "TASK-SEED-003", batch2, ord2, art2, crochet,
                10, 10, 10, 0, new BigDecimal("160.00"),
                LocalDate.now().plusDays(2), LocalDate.now(), "SUBMITTED_FOR_QC"
        );

        if (productionUpdateRepository.findAll().stream().noneMatch(u -> task2.getId().equals(u.getProductionTaskId()))) {
            productionUpdateRepository.save(ProductionUpdate.builder()
                    .productionPlanId(batch2.getId())
                    .productionTaskId(task2.getId())
                    .updatedByUserId(art3.getUserId())
                    .stageName("Zari & Bead Stitching")
                    .completedQtyDelta(8)
                    .statusSnapshot("IN_PROGRESS")
                    .notes("8 bridal Aari sleeve motifs completed and aligned for pearl finishing")
                    .build());
        }

        // 5. Quality Inspections (strictly obeying passed + rejected <= submitted) & Rework Task
        QualityInspection qc1 = ensureInspection(
                "QC-SEED-001", batch1, task1, ord1, bangles, art1, users.adminUser().getId(),
                20, 20, 18, 2, "Stone Alignment",
                "18 sets passed sparkle and clasp pull tests; 2 bangle pairs sent for stone resetting",
                List.of("/images/craft-bangles-pottery.jpg"),
                LocalDate.now().minusDays(2), LocalDate.now().minusDays(1), "PASSED_PARTIAL"
        );

        if (reworkTaskRepository.findBySourceInspectionId(qc1.getId()).isEmpty()) {
            reworkTaskRepository.save(ReworkTask.builder()
                    .reworkCode("RWK-SEED-001")
                    .productionPlanId(batch1.getId())
                    .batchCode(batch1.getBatchCode())
                    .productionTaskId(task1.getId())
                    .sourceInspectionId(qc1.getId())
                    .artisanProfileId(art1.getId())
                    .artisanNameSnapshot(art1.getFullName())
                    .productNameSnapshot(bangles.getName())
                    .rejectedQty(2)
                    .defectCategory("Stone Alignment")
                    .defectDescription("Two side kundan drops slightly tilted along inner border")
                    .inspectorRemarks("Re-glue kundan drops and cure under warm press for 20 minutes")
                    .reworkAttempt(1)
                    .dueDate(LocalDate.now().plusDays(2))
                    .status("OPEN")
                    .build());
        }

        QualityInspection qc2 = ensureInspection(
                "QC-SEED-002", batch2, task3, ord2, crochet, art2, users.adminUser().getId(),
                10, 10, 10, 0, "None",
                "10 crochet tote bags passed uniform tension and seam verification",
                List.of("/images/craft-crochet-wool.jpg"),
                LocalDate.now().minusDays(1), LocalDate.now(), "PASSED"
        );

        // Pending inspection example
        ensureInspection(
                "QC-SEED-003", batch2, task2, ord2, aari, art3, null,
                8, 0, 0, 0, null,
                "Awaiting cluster QC visual verification",
                List.of("/images/craft-aari-embroidery.jpg"),
                LocalDate.now(), null, "PENDING_INSPECTION"
        );

        // 6. Artisan Payments (PAID, APPROVED, PENDING - strictly for accepted qty, no duplicates)
        ensurePayment("PAY-SEED-001", art1, batch1, qc1, "PIECE_RATE",
                "Accepted 18 Silk Thread Bangle Sets (2 rejected excluded)",
                18, 2, new BigDecimal("45.00"), new BigDecimal("810.00"), new BigDecimal("810.00"),
                "PAID", "seed-pay-001");

        ensurePayment("PAY-SEED-002", art2, batch2, qc2, "PIECE_RATE",
                "Accepted 10 Daisy Crochet Tote Bags",
                10, 0, new BigDecimal("160.00"), new BigDecimal("1600.00"), BigDecimal.ZERO,
                "APPROVED", "seed-pay-002");

        if (artisanPaymentRepository.findByIdempotencyKey("seed-pay-003").isEmpty()) {
            artisanPaymentRepository.save(ArtisanPayment.builder()
                    .paymentCode("PAY-SEED-003")
                    .artisanProfileId(art3.getId())
                    .artisanNameSnapshot(art3.getFullName())
                    .productionPlanId(batch2.getId())
                    .batchCode(batch2.getBatchCode())
                    .paymentMethod("TASK_BASED")
                    .workCompletedLabel("Bridal Aari Motif Base Completion (4 accepted sleeves)")
                    .acceptedQty(4)
                    .rejectedQtyExcluded(0)
                    .rate(new BigDecimal("320.00"))
                    .grossEarnings(new BigDecimal("1280.00"))
                    .advances(BigDecimal.ZERO)
                    .deductions(BigDecimal.ZERO)
                    .paidAmount(BigDecimal.ZERO)
                    .status("PENDING")
                    .paymentDate(LocalDate.now())
                    .idempotencyKey("seed-pay-003")
                    .build());
        }

        // 7. Attendance Records
        ensureAttendance(art1, LocalDate.now(), "PRESENT");
        ensureAttendance(art2, LocalDate.now(), "PRESENT");
        ensureAttendance(art3, LocalDate.now(), "HALF_DAY");
        ensureAttendance(art1, LocalDate.now().minusDays(1), "PRESENT");

        // 8. Product Reviews
        ensureReview(bangles, art1, cust1, 5, "Vibrant peacock silk sheen and comfortable sizing for festive wear.");
        ensureReview(aari, art3, cust2, 5, "Exquisite Aari needlework on pure silk cloth; delivered well ahead of the wedding date.");
        ensureReview(jewellery, art1, cust1, 5, "Featherlight terracotta lotus necklace with authentic Kemp detailing.");
        ensureReview(basket, art2, cust2, 4, "Sturdy Pollachi bamboo weave that looks timeless on our dining table.");

        // 9. Role-targeted Notifications (seed only if empty)
        if (notificationRepository.count() == 0) {
            notificationRepository.saveAll(List.of(
                    AppNotification.builder()
                            .recipientUserId(users.adminUser().getId())
                            .targetRole("ADMIN")
                            .title("Low Stock & MRP Alert")
                            .message("Golden Zari & Embroidery Material Kit (14 spools) approaching reorder threshold.")
                            .targetRoute("/admin")
                            .read(false)
                            .build(),
                    AppNotification.builder()
                            .recipientUserId(art1.getUserId())
                            .targetRole("ARTISAN")
                            .title("Rework Task Assigned (RWK-SEED-001)")
                            .message("2 bangle pairs flagged for stone alignment adjustment in Batch BATCH-SEED-001.")
                            .targetRoute("/artisan")
                            .read(false)
                            .build(),
                    AppNotification.builder()
                            .recipientUserId(sup2.getUserId())
                            .targetRole("SUPPLIER")
                            .title("New Cluster Purchase Order PO-SEED-002")
                            .message("Ordered 15 spools of Golden Zari & Embroidery Material Kit for Tiruppur Aari batch.")
                            .targetRoute("/supplier")
                            .read(false)
                            .build(),
                    AppNotification.builder()
                            .recipientUserId(cust1.getUserId())
                            .targetRole("CUSTOMER")
                            .title("Order ORD-SEED-001 Delivered")
                            .message("Your Royal Peacock Silk Thread Bangle Set has been delivered. Share a review!")
                            .targetRoute("/marketplace")
                            .read(false)
                            .build()
            ));
        }
    }

    private Order ensureOrder(
            String orderCode,
            CustomerProfile customer,
            ArtisanProfile artisan,
            Product product,
            String variation,
            int qty,
            String status,
            String paymentStatus,
            int daysAgo
    ) {
        return orderRepository.findByOrderCode(orderCode).orElseGet(() -> {
            BigDecimal lineTotal = product.getPrice().multiply(BigDecimal.valueOf(qty));
            Order saved = orderRepository.save(Order.builder()
                    .orderCode(orderCode)
                    .customerProfileId(customer.getId())
                    .customerUserId(customer.getUserId())
                    .customerNameSnapshot(customer.getFullName())
                    .customerPhoneSnapshot(customer.getPhone())
                    .shippingAddressSnapshot(customer.getDeliveryAddress() + ", " + customer.getCity())
                    .assignedArtisanId(artisan.getId())
                    .assignedGroup(artisan.getGroupName())
                    .primaryProductId(product.getId())
                    .primaryProductName(product.getName())
                    .totalQuantity(qty)
                    .totalAmount(lineTotal)
                    .deliveryFee(new BigDecimal("60.00"))
                    .paymentMethod("UPI")
                    .paymentStatus(paymentStatus)
                    .status(status)
                    .orderDate(LocalDate.now().minusDays(daysAgo))
                    .expectedDelivery(LocalDate.now().plusDays(Math.max(1, 5 - daysAgo)))
                    .timeline(List.of(Order.TimelineEvent.builder()
                            .status(status)
                            .timestamp(Instant.now().minus(daysAgo, ChronoUnit.DAYS))
                            .note("Demo cluster order recorded in MongoDB")
                            .updatedByUserId(customer.getUserId())
                            .build()))
                    .build());

            orderItemRepository.save(OrderItem.builder()
                    .orderId(saved.getId())
                    .productId(product.getId())
                    .productCode(product.getProductCode())
                    .productNameSnapshot(product.getName())
                    .artisanProfileId(artisan.getId())
                    .variation(variation)
                    .quantity(qty)
                    .unitPriceSnapshot(product.getPrice())
                    .lineTotal(lineTotal)
                    .build());
            return saved;
        });
    }

    private void ensurePurchaseRequest(
            String requestCode,
            Order order,
            Product product,
            int orderQty,
            Material material,
            double requiredQty,
            String status,
            String adminUserId
    ) {
        boolean exists = purchaseRequestRepository.findByOrderId(order.getId()).stream()
                .anyMatch(pr -> requestCode.equals(pr.getRequestCode()));
        if (!exists) {
            purchaseRequestRepository.save(PurchaseRequest.builder()
                    .requestCode(requestCode)
                    .orderId(order.getId())
                    .orderCode(order.getOrderCode())
                    .productId(product.getId())
                    .productName(product.getName())
                    .orderQty(orderQty)
                    .lines(List.of(PurchaseRequest.MrpLine.builder()
                            .materialId(material.getId())
                            .materialCode(material.getMaterialCode())
                            .materialName(material.getName())
                            .unit(material.getUnit())
                            .requiredQty(requiredQty)
                            .build()))
                    .status(status)
                    .createdByUserId(adminUserId)
                    .build());
        }
    }

    private ProductionTask ensureTask(
            String taskCode,
            ProductionPlan batch,
            Order order,
            ArtisanProfile artisan,
            Product product,
            int assignedQty,
            int completedQty,
            int acceptedQty,
            int rejectedQty,
            BigDecimal ratePerUnit,
            LocalDate dueDate,
            LocalDate completionDate,
            String status
    ) {
        return productionTaskRepository.findByTaskCode(taskCode).orElseGet(() ->
                productionTaskRepository.save(ProductionTask.builder()
                        .taskCode(taskCode)
                        .productionPlanId(batch.getId())
                        .batchCode(batch.getBatchCode())
                        .orderId(order.getId())
                        .artisanProfileId(artisan.getId())
                        .artisanNameSnapshot(artisan.getFullName())
                        .productId(product.getId())
                        .productNameSnapshot(product.getName())
                        .assignedQty(assignedQty)
                        .completedQty(completedQty)
                        .acceptedQty(acceptedQty)
                        .rejectedQty(rejectedQty)
                        .ratePerUnit(ratePerUnit)
                        .dueDate(dueDate)
                        .completionDate(completionDate)
                        .status(status)
                        .build()));
    }

    private QualityInspection ensureInspection(
            String code,
            ProductionPlan batch,
            ProductionTask task,
            Order order,
            Product product,
            ArtisanProfile artisan,
            String inspectorUserId,
            int submittedQty,
            int inspectedQty,
            int passedQty,
            int rejectedQty,
            String defectCategory,
            String remarks,
            List<String> evidenceUrls,
            LocalDate submissionDate,
            LocalDate inspectionDate,
            String status
    ) {
        return qualityInspectionRepository.findByProductionPlanIdOrderByCreatedAtDesc(batch.getId()).stream()
                .filter(q -> code.equals(q.getInspectionCode()))
                .findFirst()
                .orElseGet(() -> qualityInspectionRepository.save(QualityInspection.builder()
                        .inspectionCode(code)
                        .productionPlanId(batch.getId())
                        .batchCode(batch.getBatchCode())
                        .productionTaskId(task.getId())
                        .orderId(order.getId())
                        .productId(product.getId())
                        .productNameSnapshot(product.getName())
                        .artisanProfileId(artisan.getId())
                        .artisanNameSnapshot(artisan.getFullName())
                        .inspectorUserId(inspectorUserId)
                        .submittedQty(submittedQty)
                        .inspectedQty(inspectedQty)
                        .passedQty(passedQty)
                        .rejectedQty(rejectedQty)
                        .defectCategory(defectCategory)
                        .remarks(remarks)
                        .evidenceImageUrls(evidenceUrls)
                        .submissionDate(submissionDate)
                        .inspectionDate(inspectionDate)
                        .status(status)
                        .build()));
    }

    private void ensurePayment(
            String code,
            ArtisanProfile artisan,
            ProductionPlan batch,
            QualityInspection inspection,
            String method,
            String workLabel,
            int acceptedQty,
            int rejectedExcluded,
            BigDecimal rate,
            BigDecimal gross,
            BigDecimal paidAmount,
            String status,
            String idempotencyKey
    ) {
        if (artisanPaymentRepository.findByIdempotencyKey(idempotencyKey).isEmpty()
                && artisanPaymentRepository.findByQualityInspectionId(inspection.getId()).isEmpty()) {
            artisanPaymentRepository.save(ArtisanPayment.builder()
                    .paymentCode(code)
                    .artisanProfileId(artisan.getId())
                    .artisanNameSnapshot(artisan.getFullName())
                    .productionPlanId(batch.getId())
                    .batchCode(batch.getBatchCode())
                    .qualityInspectionId(inspection.getId())
                    .inspectionCode(inspection.getInspectionCode())
                    .paymentMethod(method)
                    .workCompletedLabel(workLabel)
                    .acceptedQty(acceptedQty)
                    .rejectedQtyExcluded(rejectedExcluded)
                    .rate(rate)
                    .grossEarnings(gross)
                    .advances(BigDecimal.ZERO)
                    .deductions(BigDecimal.ZERO)
                    .paidAmount(paidAmount)
                    .status(status)
                    .paymentDate(LocalDate.now())
                    .idempotencyKey(idempotencyKey)
                    .build());
        }
    }

    private void ensureAttendance(ArtisanProfile artisan, LocalDate date, String status) {
        if (attendanceRecordRepository.findByArtisanProfileIdAndAttendanceDate(artisan.getId(), date).isEmpty()) {
            attendanceRecordRepository.save(AttendanceRecord.builder()
                    .artisanProfileId(artisan.getId())
                    .artisanNameSnapshot(artisan.getFullName())
                    .attendanceDate(date)
                    .status(status)
                    .checkInTime(Instant.now().minus(5, ChronoUnit.HOURS))
                    .build());
        }
    }

    private void ensureReview(
            Product product,
            ArtisanProfile artisan,
            CustomerProfile customer,
            int rating,
            String comment
    ) {
        boolean exists = reviewRepository.findAll().stream()
                .anyMatch(r -> product.getId().equals(r.getProductId())
                        && customer.getUserId().equals(r.getCustomerUserId()));
        if (!exists) {
            reviewRepository.save(Review.builder()
                    .productId(product.getId())
                    .artisanProfileId(artisan.getId())
                    .customerUserId(customer.getUserId())
                    .customerName(customer.getFullName().replace(" [Demo Account]", ""))
                    .rating(rating)
                    .comment(comment)
                    .reviewDate(LocalDate.now().minusDays(2))
                    .build());
        }
    }
}
