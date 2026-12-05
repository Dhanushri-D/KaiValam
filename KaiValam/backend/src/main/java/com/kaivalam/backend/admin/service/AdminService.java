package com.kaivalam.backend.admin.service;

import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.attendance.model.AttendanceRecord;
import com.kaivalam.backend.attendance.repository.AttendanceRecordRepository;
import com.kaivalam.backend.customer.repository.CustomerProfileRepository;
import com.kaivalam.backend.inventory.model.InventoryItem;
import com.kaivalam.backend.inventory.model.Material;
import com.kaivalam.backend.inventory.repository.InventoryItemRepository;
import com.kaivalam.backend.inventory.repository.MaterialRepository;
import com.kaivalam.backend.order.model.Order;
import com.kaivalam.backend.order.repository.OrderRepository;
import com.kaivalam.backend.payment.model.ArtisanPayment;
import com.kaivalam.backend.payment.repository.ArtisanPaymentRepository;
import com.kaivalam.backend.procurement.repository.PurchaseOrderRepository;
import com.kaivalam.backend.product.repository.ProductRepository;
import com.kaivalam.backend.production.repository.ProductionPlanRepository;
import com.kaivalam.backend.production.repository.ProductionTaskRepository;
import com.kaivalam.backend.quality.repository.QualityInspectionRepository;
import com.kaivalam.backend.quality.repository.ReworkTaskRepository;
import com.kaivalam.backend.supplier.repository.SupplierProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final ArtisanProfileRepository artisanRepository;
    private final SupplierProfileRepository supplierRepository;
    private final CustomerProfileRepository customerRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final ProductionPlanRepository productionPlanRepository;
    private final ProductionTaskRepository productionTaskRepository;
    private final MaterialRepository materialRepository;
    private final InventoryItemRepository inventoryItemRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final QualityInspectionRepository qualityInspectionRepository;
    private final ReworkTaskRepository reworkTaskRepository;
    private final AttendanceRecordRepository attendanceRepository;
    private final ArtisanPaymentRepository paymentRepository;

    public Map<String, Object> getDashboardMetrics() {
        List<Order> allOrders = orderRepository.findAll();
        BigDecimal totalRevenue = allOrders.stream()
                .filter(o -> !"CANCELLED".equals(o.getStatus()))
                .map(o -> o.getTotalAmount() != null ? o.getTotalAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long pendingOrders = allOrders.stream()
                .filter(o -> !List.of("DELIVERED", "COMPLETED", "CANCELLED").contains(o.getStatus()))
                .count();

        Map<String, Material> matById = materialRepository.findAll().stream()
                .collect(Collectors.toMap(Material::getId, m -> m, (a, b) -> a));

        List<InventoryItem> items = inventoryItemRepository.findAll();
        BigDecimal inventoryValue = BigDecimal.ZERO;
        long lowStockCount = 0;
        for (InventoryItem item : items) {
            Material m = matById.get(item.getMaterialId());
            BigDecimal price = (m != null && m.getAvgPurchasePrice() != null) ? m.getAvgPurchasePrice() : BigDecimal.ZERO;
            inventoryValue = inventoryValue.add(price.multiply(BigDecimal.valueOf(item.getAvailableQty())));
            if (item.getUsableQty() <= item.getReorderLevel()) {
                lowStockCount++;
            }
        }

        long activeProductionBatches = productionPlanRepository.countByStatusIn(
                List.of("WAITING_FOR_MATERIALS", "READY_FOR_PRODUCTION", "IN_PROGRESS", "PENDING_QUALITY_INSPECTION", "REWORK_REQUIRED")
        );
        long activeProductionTasks = productionTaskRepository.countByStatusIn(
                List.of("ASSIGNED", "ACCEPTED", "IN_PROGRESS", "REWORK_REQUIRED", "PENDING_QUALITY_INSPECTION")
        );
        long pendingProcurement = purchaseOrderRepository.countByStatusNotIn(List.of("RECEIVED", "CANCELLED"));
        long pendingInspections = qualityInspectionRepository.countByStatus("PENDING_INSPECTION");
        long openReworkTasks = reworkTaskRepository.countByStatusIn(List.of("OPEN", "IN_PROGRESS"));

        List<AttendanceRecord> todayAttendance = attendanceRepository.findByAttendanceDateOrderByArtisanNameSnapshotAsc(LocalDate.now());
        long presentToday = todayAttendance.stream()
                .filter(a -> "PRESENT".equals(a.getStatus()) || "HALF_DAY".equals(a.getStatus()))
                .count();

        BigDecimal pendingArtisanPayments = paymentRepository.findAll().stream()
                .map(p -> {
                    BigDecimal net = p.getGrossEarnings().subtract(p.getAdvances()).subtract(p.getDeductions()).max(BigDecimal.ZERO);
                    return net.subtract(p.getPaidAmount()).max(BigDecimal.ZERO);
                })
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalArtisans", artisanRepository.count());
        summary.put("totalSuppliers", supplierRepository.count());
        summary.put("totalCustomers", customerRepository.count());
        summary.put("totalProducts", productRepository.count());
        summary.put("totalOrders", allOrders.size());
        summary.put("pendingOrders", pendingOrders);
        summary.put("activeProductionBatches", activeProductionBatches);
        summary.put("activeProductionTasks", activeProductionTasks);
        summary.put("inventoryItemsCount", items.size());
        summary.put("inventoryStockValue", inventoryValue);
        summary.put("lowStockMaterialsCount", lowStockCount);
        summary.put("pendingProcurementCount", pendingProcurement);
        summary.put("pendingInspectionsCount", pendingInspections);
        summary.put("reworkTasksCount", openReworkTasks);
        summary.put("presentTodayCount", presentToday);
        summary.put("pendingArtisanPayments", pendingArtisanPayments);
        summary.put("totalRevenue", totalRevenue);
        return summary;
    }
}

