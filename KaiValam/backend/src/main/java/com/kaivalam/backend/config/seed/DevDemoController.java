package com.kaivalam.backend.config.seed;

import com.kaivalam.backend.attendance.repository.AttendanceRecordRepository;
import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.response.ApiResponse;
import com.kaivalam.backend.inventory.repository.InventoryItemRepository;
import com.kaivalam.backend.inventory.repository.InventoryTransactionRepository;
import com.kaivalam.backend.notification.repository.NotificationRepository;
import com.kaivalam.backend.order.repository.OrderItemRepository;
import com.kaivalam.backend.order.repository.OrderRepository;
import com.kaivalam.backend.payment.repository.ArtisanPaymentRepository;
import com.kaivalam.backend.procurement.repository.*;
import com.kaivalam.backend.production.repository.ProductionPlanRepository;
import com.kaivalam.backend.production.repository.ProductionTaskRepository;
import com.kaivalam.backend.production.repository.ProductionUpdateRepository;
import com.kaivalam.backend.quality.repository.QualityInspectionRepository;
import com.kaivalam.backend.quality.repository.ReworkTaskRepository;
import com.kaivalam.backend.review.repository.ReviewRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@Profile("dev")
@RestController
@RequestMapping(AppConstants.API_V1 + "/dev/demo")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Dev Demo Seeder", description = "Development-only demo data seeding and reset controls")
public class DevDemoController {

    private final DemoDataSeeder demoDataSeeder;
    private final NotificationRepository notificationRepository;
    private final ReviewRepository reviewRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final ArtisanPaymentRepository artisanPaymentRepository;
    private final ReworkTaskRepository reworkTaskRepository;
    private final QualityInspectionRepository qualityInspectionRepository;
    private final ProductionUpdateRepository productionUpdateRepository;
    private final ProductionTaskRepository productionTaskRepository;
    private final ProductionPlanRepository productionPlanRepository;
    private final GoodsReceiptRepository goodsReceiptRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final PurchaseRequestRepository purchaseRequestRepository;
    private final OrderItemRepository orderItemRepository;
    private final OrderRepository orderRepository;
    private final InventoryTransactionRepository transactionRepository;
    private final InventoryItemRepository inventoryItemRepository;

    @PostMapping("/seed")
    @Operation(summary = "Run idempotent demo data seeding without duplicating records (dev + Admin only)")
    public ApiResponse<DemoDataSeeder.SeedSummary> seed() {
        return ApiResponse.ok("Demo seed synchronized", demoDataSeeder.seedAll());
    }

    @PostMapping("/reset")
    @Operation(summary = "Reset transactional demo data and re-seed (strictly dev profile + Admin only)")
    public ApiResponse<DemoDataSeeder.SeedSummary> resetAndSeed() {
        log.warn("Dev-only demo reset triggered by administrator.");
        notificationRepository.deleteAll();
        reviewRepository.deleteAll();
        attendanceRecordRepository.deleteAll();
        artisanPaymentRepository.deleteAll();
        reworkTaskRepository.deleteAll();
        qualityInspectionRepository.deleteAll();
        productionUpdateRepository.deleteAll();
        productionTaskRepository.deleteAll();
        productionPlanRepository.deleteAll();
        goodsReceiptRepository.deleteAll();
        purchaseOrderRepository.deleteAll();
        purchaseRequestRepository.deleteAll();
        orderItemRepository.deleteAll();
        orderRepository.deleteAll();
        transactionRepository.deleteAll();
        inventoryItemRepository.deleteAll();
        return ApiResponse.ok("Development demo data reset and re-seeded", demoDataSeeder.seedAll());
    }
}
