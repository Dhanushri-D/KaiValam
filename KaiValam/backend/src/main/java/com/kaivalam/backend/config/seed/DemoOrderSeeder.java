package com.kaivalam.backend.config.seed;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.attendance.model.AttendanceRecord;
import com.kaivalam.backend.attendance.repository.AttendanceRecordRepository;
import com.kaivalam.backend.customer.model.CustomerProfile;
import com.kaivalam.backend.marketplace.model.CustomOrderRequest;
import com.kaivalam.backend.marketplace.repository.CustomOrderRequestRepository;
import com.kaivalam.backend.inventory.model.Material;
import com.kaivalam.backend.notification.model.AppNotification;
import com.kaivalam.backend.notification.repository.NotificationRepository;
import com.kaivalam.backend.order.model.Order;
import com.kaivalam.backend.order.model.OrderItem;
import com.kaivalam.backend.order.repository.OrderItemRepository;
import com.kaivalam.backend.order.repository.OrderRepository;
import com.kaivalam.backend.payment.model.ArtisanPayment;
import com.kaivalam.backend.payment.model.PaymentRecord;
import com.kaivalam.backend.payment.repository.ArtisanPaymentRepository;
import com.kaivalam.backend.payment.repository.PaymentRecordRepository;
import com.kaivalam.backend.procurement.model.BulkProcurementGroup;
import com.kaivalam.backend.procurement.model.GoodsReceipt;
import com.kaivalam.backend.procurement.model.PurchaseOrder;
import com.kaivalam.backend.procurement.model.PurchaseRequest;
import com.kaivalam.backend.procurement.repository.GoodsReceiptRepository;
import com.kaivalam.backend.procurement.repository.BulkProcurementGroupRepository;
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
    private final CustomOrderRequestRepository customOrderRequestRepository;
    private final BulkProcurementGroupRepository bulkProcurementGroupRepository;
    private final PaymentRecordRepository paymentRecordRepository;

    public void seed(
            DemoUserSeeder.SeededUsersContext users,
            Map<String, Material> materials,
            Map<String, Product> products
    ) {
        ArtisanProfile art1 = users.artisansByCode().get("ART-DEMO-001");
        ArtisanProfile art2 = users.artisansByCode().get("ART-DEMO-002");
        ArtisanProfile art3 = users.artisansByCode().get("ART-DEMO-003");
        ArtisanProfile art4 = users.artisansByCode().get("ART-DEMO-004");
        ArtisanProfile art5 = users.artisansByCode().get("ART-DEMO-005");
        CustomerProfile cust1 = users.customersByCode().get("CUST-DEMO-001");
        CustomerProfile cust2 = users.customersByCode().get("CUST-DEMO-002");
        CustomerProfile cust3 = users.customersByCode().get("CUST-DEMO-003");
        CustomerProfile cust4 = users.customersByCode().get("CUST-DEMO-004");
        CustomerProfile cust5 = users.customersByCode().get("CUST-DEMO-005");
        SupplierProfile sup1 = users.suppliersByCode().get("SUP-DEMO-001");
        SupplierProfile sup2 = users.suppliersByCode().get("SUP-DEMO-002");
        SupplierProfile sup3 = users.suppliersByCode().get("SUP-DEMO-003");
        SupplierProfile sup4 = users.suppliersByCode().get("SUP-DEMO-004");
        SupplierProfile sup5 = users.suppliersByCode().get("SUP-DEMO-005");

        Product bangles = products.get("PRD-SEED-001");
        Product aari = products.get("PRD-SEED-002");
        Product crochet = products.get("PRD-SEED-003");
        Product jewellery = products.get("PRD-SEED-006");
        Product basket = products.get("PRD-SEED-007");
        Product pottery = products.get("PRD-SEED-008");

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
        Order ord4 = ensureOrder(
                "ORD-SEED-004", cust3, art4, pottery, "Terracotta Red & White", 8, "IN_PRODUCTION", "PAID", 3
        );
        Order ord5 = ensureOrder(
                "ORD-SEED-005", cust4, art5, crochet, "Sage & Cream", 6, "NEW", "PENDING", 1
        );

        // 2. MRP Purchase Requests
        Material silkMat = materials.get("MAT-SEED-001");
        Material zariMat = materials.get("MAT-SEED-005");
        ensurePurchaseRequest("PR-SEED-001", ord1, bangles, 20, silkMat, 10.0, "PO_CREATED", users.adminUser().getId());
        ensurePurchaseRequest("PR-SEED-002", ord2, aari, 12, zariMat, 7.2, "SHORTAGE_DETECTED", users.adminUser().getId());
        ensurePurchaseRequest("PR-SEED-003", ord3, basket, 10, materials.get("MAT-SEED-007"), 10.0, "SHORTAGE_DETECTED", users.adminUser().getId());
        ensurePurchaseRequest("PR-SEED-004", ord4, pottery, 8, materials.get("MAT-SEED-006"), 4.0, "PO_CREATED", users.adminUser().getId());
        ensurePurchaseRequest("PR-SEED-005", ord5, crochet, 6, materials.get("MAT-SEED-004"), 12.0, "SHORTAGE_DETECTED", users.adminUser().getId());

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

        purchaseOrderRepository.findByPoCode("PO-SEED-002")
                .orElseGet(() -> purchaseOrderRepository.save(PurchaseOrder.builder()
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
                        .build()));
        PurchaseOrder po3 = ensurePurchaseOrder(
                "PO-SEED-003", materials.get("MAT-SEED-003"), sup2, 18, users.adminUser().getId()
        );
        PurchaseOrder po4 = ensurePurchaseOrder(
                "PO-SEED-004", materials.get("MAT-SEED-004"), sup1, 20, users.adminUser().getId()
        );
        PurchaseOrder po5 = ensurePurchaseOrder(
                "PO-SEED-005", materials.get("MAT-SEED-006"), sup3, 12, users.adminUser().getId()
        );
        PurchaseOrder po6 = ensurePurchaseOrder(
                "PO-SEED-006", materials.get("MAT-SEED-007"), sup4, 30, users.adminUser().getId()
        );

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
        ensureGoodsReceipt("GRN-SEED-003", "seed-grn-003", po3, materials.get("MAT-SEED-003"), users.adminUser().getId());
        ensureGoodsReceipt("GRN-SEED-004", "seed-grn-004", po4, materials.get("MAT-SEED-004"), users.adminUser().getId());
        ensureGoodsReceipt("GRN-SEED-005", "seed-grn-005", po5, materials.get("MAT-SEED-006"), users.adminUser().getId());
        ensureGoodsReceipt("GRN-SEED-006", "seed-grn-006", po6, materials.get("MAT-SEED-007"), users.adminUser().getId());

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
        ProductionPlan batch3 = ensureProductionPlan("BATCH-SEED-003", ord3, basket, art2, 10);
        ProductionPlan batch4 = ensureProductionPlan("BATCH-SEED-004", ord4, pottery, art4, 8);
        ProductionPlan batch5 = ensureProductionPlan("BATCH-SEED-005", ord5, crochet, art5, 6);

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
        ProductionTask task4 = ensureTask(
                "TASK-SEED-004", batch3, ord3, art2, basket,
                10, 7, 6, 1, new BigDecimal("125.00"),
                LocalDate.now().plusDays(3), null, "IN_PROGRESS"
        );
        ProductionTask task5 = ensureTask(
                "TASK-SEED-005", batch4, ord4, art4, pottery,
                8, 8, 7, 1, new BigDecimal("90.00"),
                LocalDate.now().plusDays(2), LocalDate.now(), "SUBMITTED_FOR_QC"
        );
        ProductionTask task6 = ensureTask(
                "TASK-SEED-006", batch5, ord5, art5, crochet,
                6, 4, 3, 1, new BigDecimal("160.00"),
                LocalDate.now().plusDays(4), null, "IN_PROGRESS"
        );

        ensureProductionUpdate(batch2, task2, art3, "Zari & Bead Stitching", 8,
                "IN_PROGRESS", "8 bridal Aari sleeve motifs completed and aligned for pearl finishing");
        ensureProductionUpdate(batch1, task1, art1, "Kundan Setting", 20,
                "QC_APPROVED", "Bangle wrapping and stone setting completed for cluster quality inspection");
        ensureProductionUpdate(batch2, task3, art2, "Panel Joining", 10,
                "SUBMITTED_FOR_QC", "Crochet tote panels joined and seams submitted for review");
        ensureProductionUpdate(batch3, task4, art2, "Rim Binding", 7,
                "IN_PROGRESS", "Seven bamboo baskets have completed rim binding");
        ensureProductionUpdate(batch4, task5, art4, "Mineral Painting", 8,
                "SUBMITTED_FOR_QC", "Terracotta pieces painted and ready for final inspection");
        ensureProductionUpdate(batch5, task6, art5, "Motif Crocheting", 4,
                "IN_PROGRESS", "Four crochet panels completed in sage and cream yarn");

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
        QualityInspection qc4 = ensureInspection(
                "QC-SEED-004", batch3, task4, ord3, basket, art2, users.adminUser().getId(),
                7, 7, 6, 1, "Edge Binding",
                "Six baskets passed; one basket requires a tighter rim binding",
                List.of("/images/craft-decor-baskets.jpg"),
                LocalDate.now().minusDays(1), LocalDate.now(), "PASSED_PARTIAL"
        );
        QualityInspection qc5 = ensureInspection(
                "QC-SEED-005", batch4, task5, ord4, pottery, art4, users.adminUser().getId(),
                8, 8, 7, 1, "Paint Finish",
                "One diya requires a second protective coat before dispatch",
                List.of("/images/craft-bangles-pottery.jpg"),
                LocalDate.now(), LocalDate.now(), "PASSED_PARTIAL"
        );
        QualityInspection qc6 = ensureInspection(
                "QC-SEED-006", batch5, task6, ord5, crochet, art5, users.adminUser().getId(),
                4, 4, 3, 1, "Seam Tension",
                "One tote seam needs reinforcement; remaining panels passed inspection",
                List.of("/images/craft-crochet-wool.jpg"),
                LocalDate.now(), LocalDate.now(), "PASSED_PARTIAL"
        );
        QualityInspection qc7 = ensureInspection(
                "QC-SEED-007", batch5, task6, ord5, crochet, art5, null,
                2, 2, 1, 1, "Strap Reinforcement",
                "One sample strap requires an additional reinforcement stitch",
                List.of("/images/craft-crochet-wool.jpg"),
                LocalDate.now(), LocalDate.now(), "PASSED_PARTIAL"
        );
        ensureReworkTask("RWK-SEED-002", batch4, task5, qc5, art4, pottery, 1, "Paint Finish");
        ensureReworkTask("RWK-SEED-003", batch5, task6, qc6, art5, crochet, 1, "Seam Tension");
        ensureReworkTask("RWK-SEED-004", batch5, task6, qc7, art5, crochet, 1, "Sample Check");
        ensureReworkTask("RWK-SEED-005", batch3, task4, qc4, art2, basket, 1, "Edge Binding");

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
        ensurePayment("PAY-SEED-004", art4, batch4, qc5, "PIECE_RATE",
                "Accepted 7 painted terracotta pieces; one item excluded for finish rework",
                7, 1, new BigDecimal("90.00"), new BigDecimal("630.00"), BigDecimal.ZERO,
                "PENDING", "seed-pay-004");
        ensurePayment("PAY-SEED-005", art5, batch5, qc6, "PIECE_RATE",
                "Accepted 3 crochet tote panels; one seam returned for reinforcement",
                3, 1, new BigDecimal("160.00"), new BigDecimal("480.00"), BigDecimal.ZERO,
                "APPROVED", "seed-pay-005");

        // 7. Attendance Records
        ensureAttendance(art1, LocalDate.now(), "PRESENT");
        ensureAttendance(art2, LocalDate.now(), "PRESENT");
        ensureAttendance(art3, LocalDate.now(), "HALF_DAY");
        ensureAttendance(art1, LocalDate.now().minusDays(1), "PRESENT");
        ensureAttendance(art4, LocalDate.now(), "PRESENT");

        // 8. Product Reviews
        ensureReview(bangles, art1, cust1, 5, "Vibrant peacock silk sheen and comfortable sizing for festive wear.");
        ensureReview(aari, art3, cust2, 5, "Exquisite Aari needlework on pure silk cloth; delivered well ahead of the wedding date.");
        ensureReview(jewellery, art1, cust1, 5, "Featherlight terracotta lotus necklace with authentic Kemp detailing.");
        ensureReview(basket, art2, cust2, 4, "Sturdy Pollachi bamboo weave that looks timeless on our dining table.");
        ensureReview(pottery, art4, cust3, 5, "Beautifully finished terracotta diyas, packed safely and delivered on time.");

        // 9. Role-targeted Notifications
        ensureNotification(users.adminUser().getId(), "ADMIN", "Low Stock & MRP Alert",
                "Golden Zari & Embroidery Material Kit is approaching its reorder threshold.", "/admin");
        ensureNotification(art1.getUserId(), "ARTISAN", "Rework Task Assigned (RWK-SEED-001)",
                "Two bangle pairs need a stone alignment adjustment in Batch BATCH-SEED-001.", "/artisan");
        ensureNotification(sup2.getUserId(), "SUPPLIER", "New Cluster Purchase Order PO-SEED-002",
                "The cluster ordered golden zari for a Tiruppur Aari batch.", "/supplier");
        ensureNotification(cust1.getUserId(), "CUSTOMER", "Order ORD-SEED-001 Delivered",
                "Your silk thread bangle set has been delivered. Share a review!", "/marketplace");
        ensureNotification(cust3.getUserId(), "CUSTOMER", "Custom request quote ready",
                "A craft studio has responded to your custom decor request.", "/marketplace");

        seedCustomOrderRequests(art1, art2, art3, art4, art5, cust1, cust2, cust3, cust4, cust5,
                bangles, aari, crochet, basket, pottery);
        seedBulkProcurementGroups(materials, sup1, sup2, sup5, art1, art2, art3, art4, art5);
        seedPaymentRecords(users, art1, art2, art3, art4, art5, batch1, batch2, batch3, batch4, batch5);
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

    private PurchaseOrder ensurePurchaseOrder(
            String code,
            Material material,
            SupplierProfile supplier,
            double quantity,
            String adminUserId
    ) {
        return purchaseOrderRepository.findByPoCode(code).orElseGet(() -> {
            BigDecimal unitPrice = material.getAvgPurchasePrice();
            return purchaseOrderRepository.save(PurchaseOrder.builder()
                    .poCode(code)
                    .materialId(material.getId())
                    .materialCode(material.getMaterialCode())
                    .materialNameSnapshot(material.getName())
                    .unit(material.getUnit())
                    .supplierSourceType("REGISTERED")
                    .supplierProfileId(supplier.getId())
                    .supplierNameSnapshot(supplier.getBusinessName())
                    .supplierContactSnapshot(supplier.getPhone())
                    .orderedQty(quantity)
                    .receivedQty(quantity)
                    .acceptedQty(quantity)
                    .unitPrice(unitPrice)
                    .totalCost(unitPrice.multiply(BigDecimal.valueOf((long) quantity)))
                    .orderDate(LocalDate.now().minusDays(3))
                    .expectedDate(LocalDate.now().minusDays(1))
                    .status("RECEIVED")
                    .paymentStatus("PAID")
                    .createdByUserId(adminUserId)
                    .notes("Seeded demo purchase for local cluster inventory")
                    .build());
        });
    }

    private void ensureGoodsReceipt(
            String grnCode,
            String idempotencyKey,
            PurchaseOrder purchaseOrder,
            Material material,
            String adminUserId
    ) {
        if (goodsReceiptRepository.findByIdempotencyKey(idempotencyKey).isEmpty()) {
            goodsReceiptRepository.save(GoodsReceipt.builder()
                    .grnCode(grnCode)
                    .purchaseOrderId(purchaseOrder.getId())
                    .poCode(purchaseOrder.getPoCode())
                    .materialId(material.getId())
                    .receivedQty(purchaseOrder.getOrderedQty())
                    .acceptedQty(purchaseOrder.getAcceptedQty())
                    .rejectedQty(purchaseOrder.getRejectedQty())
                    .actualUnitPrice(purchaseOrder.getUnitPrice())
                    .invoiceRef("INV-" + grnCode)
                    .notes("Demo goods receipt verified against the purchase order")
                    .verifiedByUserId(adminUserId)
                    .idempotencyKey(idempotencyKey)
                    .receivedAt(Instant.now().minus(2, ChronoUnit.DAYS))
                    .build());
        }
    }

    private ProductionPlan ensureProductionPlan(
            String code,
            Order order,
            Product product,
            ArtisanProfile artisan,
            int quantity
    ) {
        return productionPlanRepository.findByBatchCode(code).orElseGet(() ->
                productionPlanRepository.save(ProductionPlan.builder()
                        .batchCode(code)
                        .orderId(order.getId())
                        .orderCode(order.getOrderCode())
                        .productId(product.getId())
                        .productNameSnapshot(product.getName())
                        .requiredQty(quantity)
                        .startDate(LocalDate.now().minusDays(1))
                        .targetDate(LocalDate.now().plusDays(5))
                        .materialsReserved(true)
                        .priority("NORMAL")
                        .stages(product.getWorkflowStages())
                        .assignedArtisanIds(List.of(artisan.getId()))
                        .status("IN_PROGRESS")
                        .build()));
    }

    private void ensureProductionUpdate(
            ProductionPlan batch,
            ProductionTask task,
            ArtisanProfile artisan,
            String stage,
            int quantity,
            String status,
            String notes
    ) {
        boolean exists = productionUpdateRepository.findAll().stream()
                .anyMatch(update -> task.getId().equals(update.getProductionTaskId()));
        if (!exists) {
            productionUpdateRepository.save(ProductionUpdate.builder()
                    .productionPlanId(batch.getId())
                    .productionTaskId(task.getId())
                    .updatedByUserId(artisan.getUserId())
                    .stageName(stage)
                    .completedQtyDelta(quantity)
                    .statusSnapshot(status)
                    .notes(notes)
                    .build());
        }
    }

    private void ensureReworkTask(
            String code,
            ProductionPlan batch,
            ProductionTask task,
            QualityInspection inspection,
            ArtisanProfile artisan,
            Product product,
            int quantity,
            String defect
    ) {
        if (reworkTaskRepository.findBySourceInspectionId(inspection.getId()).isEmpty()) {
            reworkTaskRepository.save(ReworkTask.builder()
                    .reworkCode(code)
                    .productionPlanId(batch.getId())
                    .batchCode(batch.getBatchCode())
                    .productionTaskId(task.getId())
                    .sourceInspectionId(inspection.getId())
                    .artisanProfileId(artisan.getId())
                    .artisanNameSnapshot(artisan.getFullName())
                    .productNameSnapshot(product.getName())
                    .rejectedQty(quantity)
                    .defectCategory(defect)
                    .defectDescription("A sample did not meet the final finishing standard.")
                    .inspectorRemarks("Complete the correction and submit the item for another inspection.")
                    .reworkAttempt(1)
                    .dueDate(LocalDate.now().plusDays(3))
                    .status("OPEN")
                    .build());
        }
    }

    private void ensureNotification(
            String userId,
            String role,
            String title,
            String message,
            String route
    ) {
        boolean exists = notificationRepository.findAll().stream()
                .anyMatch(notification -> title.equals(notification.getTitle())
                        && userId.equals(notification.getRecipientUserId()));
        if (!exists) {
            notificationRepository.save(AppNotification.builder()
                    .recipientUserId(userId)
                    .targetRole(role)
                    .title(title)
                    .message(message)
                    .targetRoute(route)
                    .read(false)
                    .build());
        }
    }

    private void seedCustomOrderRequests(
            ArtisanProfile art1,
            ArtisanProfile art2,
            ArtisanProfile art3,
            ArtisanProfile art4,
            ArtisanProfile art5,
            CustomerProfile cust1,
            CustomerProfile cust2,
            CustomerProfile cust3,
            CustomerProfile cust4,
            CustomerProfile cust5,
            Product bangles,
            Product aari,
            Product crochet,
            Product basket,
            Product pottery
    ) {
        List<CustomOrderRequest> requests = List.of(
                customRequest("COR-SEED-001", cust1, art1, bangles, "Create a teal and gold set sized for a family celebration.", "INR 1,000-1,500", "/images/craft-bangles-pottery.jpg"),
                customRequest("COR-SEED-002", cust2, art3, aari, "Add a small floral Aari motif to a maroon blouse piece.", "INR 2,000-3,000", "/images/craft-aari-embroidery.jpg"),
                customRequest("COR-SEED-003", cust3, art5, crochet, "Make a medium crochet tote in sage green with a secure lining.", "INR 1,000-1,500", "/images/craft-crochet-wool.jpg"),
                customRequest("COR-SEED-004", cust4, art2, basket, "Prepare a pair of natural bamboo baskets for pantry storage.", "INR 800-1,200", "/images/craft-decor-baskets.jpg"),
                customRequest("COR-SEED-005", cust5, art4, pottery, "Paint a set of terracotta diyas in a traditional kolam pattern.", "INR 500-900", "/images/craft-bangles-pottery.jpg")
        );
        for (CustomOrderRequest request : requests) {
            boolean exists = customOrderRequestRepository.findAll().stream()
                    .anyMatch(saved -> request.getRequestCode().equals(saved.getRequestCode()));
            if (!exists) customOrderRequestRepository.save(request);
        }
    }

    private CustomOrderRequest customRequest(
            String code,
            CustomerProfile customer,
            ArtisanProfile artisan,
            Product product,
            String requirements,
            String budget,
            String imageUrl
    ) {
        return CustomOrderRequest.builder()
                .requestCode(code)
                .customerUserId(customer.getUserId())
                .customerName(customer.getFullName().replace(" [Demo Account]", ""))
                .customerContact(customer.getPhone())
                .artisanProfileId(artisan.getId())
                .artisanNameSnapshot(artisan.getFullName())
                .productId(product.getId())
                .productName(product.getName())
                .requirements(requirements)
                .budgetHint(budget)
                .referenceImageUrl(imageUrl)
                .status("PENDING_QUOTE")
                .build();
    }

    private void seedBulkProcurementGroups(
            Map<String, Material> materials,
            SupplierProfile sup1,
            SupplierProfile sup2,
            SupplierProfile sup5,
            ArtisanProfile art1,
            ArtisanProfile art2,
            ArtisanProfile art3,
            ArtisanProfile art4,
            ArtisanProfile art5
    ) {
        List<BulkProcurementGroup> groups = List.of(
                bulkGroup("BULK-SEED-001", materials.get("MAT-SEED-001"), sup1, art1, art2),
                bulkGroup("BULK-SEED-002", materials.get("MAT-SEED-002"), sup2, art2, art3),
                bulkGroup("BULK-SEED-003", materials.get("MAT-SEED-003"), sup2, art1, art4),
                bulkGroup("BULK-SEED-004", materials.get("MAT-SEED-004"), sup1, art3, art5),
                bulkGroup("BULK-SEED-005", materials.get("MAT-SEED-005"), sup5, art4, art5)
        );
        for (BulkProcurementGroup group : groups) {
            boolean exists = bulkProcurementGroupRepository.findAll().stream()
                    .anyMatch(saved -> group.getGroupCode().equals(saved.getGroupCode()));
            if (!exists) bulkProcurementGroupRepository.save(group);
        }
    }

    private BulkProcurementGroup bulkGroup(
            String code,
            Material material,
            SupplierProfile supplier,
            ArtisanProfile artisan1,
            ArtisanProfile artisan2
    ) {
        BigDecimal unitPrice = material.getAvgPurchasePrice();
        return BulkProcurementGroup.builder()
                .groupCode(code)
                .title("Shared purchase: " + material.getName())
                .materialId(material.getId())
                .materialName(material.getName())
                .unit(material.getUnit())
                .individualUnitPrice(unitPrice)
                .bulkUnitPrice(unitPrice.multiply(new BigDecimal("0.90")).setScale(2, java.math.RoundingMode.HALF_UP))
                .selectedSupplierId(supplier.getId())
                .selectedSupplierName(supplier.getBusinessName())
                .status("OPEN_FOR_CONFIRMATION")
                .participants(List.of(
                        BulkProcurementGroup.BulkParticipant.builder()
                                .artisanProfileId(artisan1.getId())
                                .artisanName(artisan1.getFullName())
                                .qty(10)
                                .confirmed(true)
                                .build(),
                        BulkProcurementGroup.BulkParticipant.builder()
                                .artisanProfileId(artisan2.getId())
                                .artisanName(artisan2.getFullName())
                                .qty(8)
                                .confirmed(false)
                                .build()
                ))
                .build();
    }

    private void seedPaymentRecords(
            DemoUserSeeder.SeededUsersContext users,
            ArtisanProfile art1,
            ArtisanProfile art2,
            ArtisanProfile art3,
            ArtisanProfile art4,
            ArtisanProfile art5,
            ProductionPlan batch1,
            ProductionPlan batch2,
            ProductionPlan batch3,
            ProductionPlan batch4,
            ProductionPlan batch5
    ) {
        List<ArtisanProfile> artisans = List.of(art1, art2, art3, art4, art5);
        List<ProductionPlan> batches = List.of(batch1, batch2, batch3, batch4, batch5);
        for (int i = 0; i < artisans.size(); i++) {
            String key = "seed-ledger-" + (i + 1);
            if (paymentRecordRepository.findByIdempotencyKey(key).isEmpty()) {
                paymentRecordRepository.save(PaymentRecord.builder()
                        .referenceCode("LEDGER-SEED-" + String.format("%03d", i + 1))
                        .category("ARTISAN_PAYOUT")
                        .targetEntityId(artisans.get(i).getId())
                        .amount(new BigDecimal("450.00").multiply(BigDecimal.valueOf(i + 1)))
                        .mode("BANK_TRANSFER")
                        .status(i == 0 ? "PAID" : "RECORDED")
                        .notes("Development sample payout for " + batches.get(i).getBatchCode())
                        .recordedByUserId(users.adminUser().getId())
                        .idempotencyKey(key)
                        .build());
            }
        }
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
