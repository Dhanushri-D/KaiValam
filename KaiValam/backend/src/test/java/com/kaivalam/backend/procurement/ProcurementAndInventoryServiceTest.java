package com.kaivalam.backend.procurement;

import com.kaivalam.backend.audit.service.AuditService;
import com.kaivalam.backend.common.exception.BadRequestException;
import com.kaivalam.backend.common.exception.ForbiddenException;
import com.kaivalam.backend.inventory.model.InventoryItem;
import com.kaivalam.backend.inventory.model.Material;
import com.kaivalam.backend.inventory.repository.InventoryItemRepository;
import com.kaivalam.backend.inventory.repository.InventoryTransactionRepository;
import com.kaivalam.backend.inventory.repository.MaterialRepository;
import com.kaivalam.backend.inventory.service.InventoryService;
import com.kaivalam.backend.notification.service.NotificationService;
import com.kaivalam.backend.order.repository.OrderRepository;
import com.kaivalam.backend.procurement.dto.SupplierComparisonRow;
import com.kaivalam.backend.procurement.model.ExternalSupplierQuote;
import com.kaivalam.backend.procurement.model.GoodsReceipt;
import com.kaivalam.backend.procurement.model.PurchaseOrder;
import com.kaivalam.backend.procurement.model.SupplierMaterialListing;
import com.kaivalam.backend.procurement.repository.*;
import com.kaivalam.backend.procurement.service.ProcurementService;
import com.kaivalam.backend.product.repository.ProductRepository;
import com.kaivalam.backend.production.repository.ProductionPlanRepository;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.supplier.repository.SupplierProfileRepository;
import com.kaivalam.backend.user.model.AccountStatus;
import com.kaivalam.backend.user.model.Role;
import com.kaivalam.backend.user.model.User;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProcurementAndInventoryServiceTest {

    @Mock private MaterialRepository materialRepository;
    @Mock private InventoryItemRepository inventoryItemRepository;
    @Mock private InventoryTransactionRepository transactionRepository;
    @Mock private SupplierProfileRepository supplierProfileRepository;
    @Mock private SupplierMaterialListingRepository listingRepository;
    @Mock private SupplierQuoteRepository supplierQuoteRepository;
    @Mock private ExternalSupplierQuoteRepository externalQuoteRepository;
    @Mock private PurchaseRequestRepository purchaseRequestRepository;
    @Mock private PurchaseOrderRepository purchaseOrderRepository;
    @Mock private GoodsReceiptRepository goodsReceiptRepository;
    @Mock private BulkProcurementGroupRepository bulkGroupRepository;
    @Mock private ProductionPlanRepository productionPlanRepository;
    @Mock private ProductRepository productRepository;
    @Mock private OrderRepository orderRepository;
    @Mock private NotificationService notificationService;
    @Mock private AuditService auditService;

    private ProcurementService procurementService;
    private InventoryService inventoryService;

    @BeforeEach
    void setUp() {
        procurementService = new ProcurementService(
                materialRepository, inventoryItemRepository, transactionRepository,
                supplierProfileRepository, listingRepository, supplierQuoteRepository,
                externalQuoteRepository, purchaseRequestRepository, purchaseOrderRepository,
                goodsReceiptRepository, bulkGroupRepository, productionPlanRepository,
                productRepository, orderRepository, notificationService, auditService
        );
        inventoryService = new InventoryService(
                materialRepository, inventoryItemRepository, transactionRepository, notificationService
        );

        User admin = User.builder()
                .id("adm-1").email("admin@kaivalam.in").phone("+919000000000")
                .fullName("Cluster Admin").passwordHash("hash")
                .role(Role.ADMIN).status(AccountStatus.ACTIVE).build();
        UserPrincipal principal = new UserPrincipal(admin);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities())
        );
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void comparesRegisteredAndExternalSupplierQuotesByTotalLandedCost() {
        when(materialRepository.findById("mat-1")).thenReturn(Optional.of(
                Material.builder().id("mat-1").name("Woollen Thread").build()
        ));
        SupplierMaterialListing reg = SupplierMaterialListing.builder()
                .id("lst-1").listingCode("LST-01").supplierProfileId("sup-1")
                .supplierNameSnapshot("Cauvery Yarns").supplierLocationSnapshot("Erode")
                .materialId("mat-1").materialName("Woollen Thread").unit("kg")
                .unitPrice(new BigDecimal("450.00")).bulkPrice(new BigDecimal("400.00")).bulkMinQty(20)
                .availableQty(50).qualityGrade("Grade A+").deliveryCharge(new BigDecimal("100.00")).deliveryDays(2)
                .build();
        ExternalSupplierQuote ext = ExternalSupplierQuote.builder()
                .id("ext-1").quoteCode("EXT-QT-01").supplierName("Tiruppur Bazaar")
                .contactNumber("+91 98940 11223").location("Tiruppur")
                .materialId("mat-1").materialName("Woollen Thread").unit("kg")
                .unitPrice(new BigDecimal("420.00")).availableQty(25)
                .qualityGrade("Grade A").deliveryCharge(new BigDecimal("120.00"))
                .expectedDeliveryDate(LocalDate.now().plusDays(1)).deliveryDays(1)
                .build();

        when(listingRepository.findByMaterialIdAndActiveTrue("mat-1")).thenReturn(List.of(reg));
        when(supplierQuoteRepository.findByMaterialId("mat-1")).thenReturn(List.of());
        when(externalQuoteRepository.findByMaterialId("mat-1")).thenReturn(List.of(ext));

        List<SupplierComparisonRow> rows = procurementService.compareQuotes("mat-1", 8);
        assertThat(rows).hasSize(2);
        // External: 8 * 420 + 120 = 3480; Registered: 8 * 450 + 100 = 3700
        assertThat(rows.get(0).getSupplierSourceType()).isEqualTo("EXTERNAL");
        assertThat(rows.get(0).getTotalLandedCost()).isEqualByComparingTo("3480.00");
        assertThat(rows.get(1).getTotalLandedCost()).isEqualByComparingTo("3700.00");
    }

    @Test
    void creatingPurchaseOrderDoesNotIncreaseInventoryAndGoodsReceiptAcceptsOnlyAcceptedQty() {
        Material mat = Material.builder()
                .id("mat-1").materialCode("MAT-01").name("Woollen Thread").unit("kg")
                .avgPurchasePrice(new BigDecimal("440.00")).build();
        InventoryItem inv = InventoryItem.builder()
                .id("inv-1").materialId("mat-1").materialCode("MAT-01").materialName("Woollen Thread")
                .unit("kg").availableQty(2.0).reservedQty(0.0).reorderLevel(5.0).build();

        when(materialRepository.findById("mat-1")).thenReturn(Optional.of(mat));
        when(purchaseOrderRepository.save(any(PurchaseOrder.class))).thenAnswer(i -> {
            PurchaseOrder po = i.getArgument(0);
            po.setId("po-1");
            return po;
        });

        PurchaseOrder po = procurementService.createPurchaseOrder(
                "mat-1", "EXTERNAL", null, null, "Tiruppur Bazaar", "+919894011223",
                10.0, new BigDecimal("420.00"), new BigDecimal("120.00"), LocalDate.now().plusDays(1), "Urgent"
        );
        // Creating PO must NOT touch inventoryItemRepository
        verify(inventoryItemRepository, never()).save(any());
        assertThat(inv.getAvailableQty()).isEqualTo(2.0);
        assertThat(po.getTotalCost()).isEqualByComparingTo("4320.00");

        when(purchaseOrderRepository.findById("po-1")).thenReturn(Optional.of(po));
        when(inventoryItemRepository.findByMaterialId("mat-1")).thenReturn(Optional.of(inv));
        when(goodsReceiptRepository.save(any(GoodsReceipt.class))).thenAnswer(i -> i.getArgument(0));
        when(productionPlanRepository.findByStatus("WAITING_FOR_MATERIALS")).thenReturn(List.of());

        GoodsReceipt grn = procurementService.confirmGoodsReceipt(
                "po-1", 10.0, 8.5, 1.5, new BigDecimal("420.00"), "INV-01", "1.5 kg damp", "idem-grn-1"
        );
        assertThat(grn.getAcceptedQty()).isEqualTo(8.5);
        assertThat(grn.getRejectedQty()).isEqualTo(1.5);
        // Only accepted 8.5 kg added to initial 2.0 kg => 10.5 kg
        assertThat(inv.getAvailableQty()).isEqualTo(10.5);
    }

    @Test
    void inventoryPreventsNegativeStockWithoutAdminOverride() {
        when(materialRepository.findById("mat-1")).thenReturn(Optional.of(
                Material.builder().id("mat-1").name("Woollen Thread").build()
        ));
        InventoryItem inv = InventoryItem.builder()
                .id("inv-1").materialId("mat-1").materialCode("MAT-01").materialName("Woollen Thread")
                .unit("kg").availableQty(3.0).reservedQty(1.0).reorderLevel(5.0).build();
        when(inventoryItemRepository.findByMaterialId("mat-1")).thenReturn(Optional.of(inv));

        assertThatThrownBy(() -> inventoryService.adjustStock(
                "mat-1", "CONSUMED", 5.0, "REF-1", "Over consume", false, null
        )).isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Negative inventory");
    }

    @Test
    void artisanCannotCreatePurchaseOrderForAnotherArtisansMaterial() {
        User artisan = User.builder()
        .id("artisan-1").email("artisan@kaivalam.in").phone("+919000000001")
        .fullName("Test Artisan").passwordHash("hash")
        .role(Role.ARTISAN).status(AccountStatus.ACTIVE).build();
        UserPrincipal principal = new UserPrincipal(artisan);
        SecurityContextHolder.getContext().setAuthentication(
        new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities())
        );
        when(materialRepository.findById("mat-1")).thenReturn(Optional.of(
        Material.builder().id("mat-1").name("Woollen Thread").createdByUserId("artisan-2").build()
        ));

        assertThatThrownBy(() -> procurementService.createPurchaseOrder(
        "mat-1", "EXTERNAL", null, null, "Local Supplier", null,
        2.0, new BigDecimal("100.00"), BigDecimal.ZERO, LocalDate.now(), null
        )).isInstanceOf(ForbiddenException.class)
        .hasMessageContaining("own inventory");
        verify(purchaseOrderRepository, never()).save(any(PurchaseOrder.class));
    }
}
